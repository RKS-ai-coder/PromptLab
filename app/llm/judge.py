from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI

from app.core.config import settings
from app.schemas import JudgeEvalResponse


class JudgeService:

    def __init__(self):
        self.llm = ChatGoogleGenerativeAI(
            model=settings.LLM_MODEL,
            google_api_key=settings.LLM_API_KEY,
            temperature=0,
        )

        self.structured_llm = self.llm.with_structured_output(
            JudgeEvalResponse
        )

    async def evaluate(
        self,
        input_text: str,
        output_text: str,
        criteria: list[dict],
    ) -> JudgeEvalResponse:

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

        result = await chain.ainvoke(
            {
                "input_text": input_text,
                "output_text": output_text,
                "criteria_text": criteria_text,
            }
        )

        return result