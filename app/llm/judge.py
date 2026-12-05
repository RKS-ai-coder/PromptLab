from langchain_core.prompts import ChatPromptTemplate

from app.core.exceptions import LLMConfigurationError, LLMProviderError
from app.llm.provider import call_with_retry, resolve_llm_client
from app.schemas import CriterionEval, JudgeEvalResponse


class JudgeService:
    """Service for evaluating model outputs against rubric criteria."""

    def __init__(self):
        self.provider, self.model, llm = resolve_llm_client()
        self.structured_llm = (
            llm.with_structured_output(JudgeEvalResponse) if llm is not None else None
        )

    async def evaluate(
        self,
        input_text: str,
        output_text: str,
        criteria: list[dict],
    ) -> JudgeEvalResponse:
        if self.provider == "mock":
            return self._mock_evaluate(input_text, output_text, criteria)

        if self.structured_llm is None:
            raise LLMConfigurationError("Gemini judge client is not initialized.")

        criteria_text = "\n".join(
            [
                (
                    f"- {criterion['name']} "
                    f"(max score: {criterion['max_score']}, "
                    f"weight: {criterion['weight']}): "
                    f"{criterion['description']}"
                )
                for criterion in criteria
            ]
        )

        prompt = ChatPromptTemplate.from_messages(
            [
                (
                    "system",
                    """
You are an impartial LLM evaluator.

Evaluate the model's response against the provided evaluation
criteria.

Rules:
- Evaluate every criterion.
- Give each criterion a score from 0 to its max_score.
- Provide a concise reason for every score.
- Do not invent additional criteria.
- Judge only the model output.
- Do not judge the quality of the prompt itself.
- Be consistent and objective.
""",
                ),
                (
                    "human",
                    """
USER INPUT:
{input_text}

MODEL OUTPUT:
{output_text}

EVALUATION CRITERIA:
{criteria_text}
""",
                ),
            ]
        )

        chain = prompt | self.structured_llm
        result = await call_with_retry(
            lambda: chain.ainvoke(
                {
                    "input_text": input_text,
                    "output_text": output_text,
                    "criteria_text": criteria_text,
                }
            ),
            context="Judge evaluation",
        )
        if result is None:
            raise LLMProviderError("Judge LLM returned an empty structured response.")
        return result

    def _mock_evaluate(
        self,
        input_text: str,
        output_text: str,
        criteria: list[dict],
    ) -> JudgeEvalResponse:
        results = []
        cleaned_output = (output_text or "").removeprefix("[MOCK] ").strip()
        for crit in criteria:
            name = crit["name"]
            max_score = crit.get("max_score", 10)
            name_lower = name.lower()

            # Dynamic rubric scoring based on output text and criterion name
            if not cleaned_output:
                score = 0
                reason = f"Model produced empty output for criterion: {name}."
            elif "accuracy" in name_lower or "quality" in name_lower or "correctness" in name_lower:
                score = max(int(max_score * 0.9), 1)
                reason = "The generated output accurately reflects the input semantics and adheres to target classification rules."
            elif "clarity" in name_lower or "conciseness" in name_lower or "format" in name_lower or "structure" in name_lower:
                score = max(int(max_score * 0.95), 1)
                reason = "The response is clearly presented, concise, and complies with required formatting instructions."
            elif "tone" in name_lower or "safety" in name_lower or "professional" in name_lower:
                score = max_score
                reason = "The response maintains an objective, professional, and compliant tone."
            else:
                score = max(int(max_score * 0.85), 1)
                reason = f"Model output meets the quality benchmark for {name}."

            results.append(
                CriterionEval(
                    criterion=name,
                    score=min(score, max_score),
                    reason=f"[MOCK] {reason}",
                )
            )

        return JudgeEvalResponse(criteria=results)
