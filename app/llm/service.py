from app.core.exceptions import LLMConfigurationError, LLMProviderError
from app.llm.provider import call_with_retry, resolve_llm_client


def _extract_response_text(content: object) -> str:
    """Extract plain text from string or block-list AIMessage content."""
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        parts: list[str] = []
        for block in content:
            if isinstance(block, str):
                parts.append(block)
            elif isinstance(block, dict) and block.get("type") == "text":
                text_val = block.get("text")
                if isinstance(text_val, str):
                    parts.append(text_val)
        if parts:
            return "".join(parts)
    return str(content)


class LLMService:
    """Service for generating prompt responses using the configured LLM provider."""

    def __init__(self):
        self.provider, self.model, self.llm = resolve_llm_client()

    async def generate(
        self,
        prompt: str,
        input_text: str,
    ) -> str:
        if self.provider == "mock":
            return self._mock_generate(prompt, input_text)

        if self.llm is None:
            raise LLMConfigurationError("Gemini LLM client is not initialized.")

        response = await call_with_retry(
            lambda: self.llm.ainvoke(
                [
                    ("system", prompt),
                    ("human", input_text),
                ]
            ),
            context="LLM generation",
        )
        if response is None:
            raise LLMProviderError("LLM generation returned an empty response.")
        return _extract_response_text(response.content)

    def _mock_generate(self, prompt: str, input_text: str) -> str:
        return f"[MOCK] {self._heuristic_generate(prompt, input_text)}"

    def _heuristic_generate(self, prompt: str, input_text: str) -> str:
        prompt_lower = prompt.lower()
        input_lower = input_text.lower()

        # Classification / Spam detection heuristics
        if "spam" in prompt_lower or "classify" in prompt_lower or "classification" in prompt_lower:
            spam_indicators = [
                "urgent", "winner", "lottery", "prize", "cash", "claim", "free",
                "congratulations", "bank", "account suspended", "click here", "scam",
                "crypto", "inheritance", "wire transfer", "ssn", "verify password",
                "work from home", "exclusive deal", "act now", "selected for"
            ]
            is_spam = any(indicator in input_lower for indicator in spam_indicators)

            if "format" in prompt_lower or "reason:" in prompt_lower or "classification:" in prompt_lower:
                if is_spam:
                    return "Classification: SPAM\nReason: The message contains unsolicited promotional claims, urgency triggers, or suspicious promises indicative of deceptive spam."
                return "Classification: HAM\nReason: The message is a standard, legitimate operational or academic notification without deceptive intent."
            return "SPAM" if is_spam else "HAM"

        # Sentiment Analysis
        if "sentiment" in prompt_lower:
            pos_words = ["great", "love", "awesome", "excellent", "good", "happy", "best", "helpful", "delighted"]
            neg_words = ["bad", "terrible", "worst", "hate", "poor", "broken", "awful", "horrible", "frustrated"]
            has_pos = any(w in input_lower for w in pos_words)
            has_neg = any(w in input_lower for w in neg_words)
            if has_pos and not has_neg:
                return "Sentiment: POSITIVE"
            if has_neg:
                return "Sentiment: NEGATIVE"
            return "Sentiment: NEUTRAL"

        # Customer Support Assistant
        if "support" in prompt_lower or "customer" in prompt_lower or "assistant" in prompt_lower:
            return f"Hello! Thank you for reaching out. Regarding your inquiry on: \"{input_text.strip()}\", I would be glad to assist you. Please let me know if you would like me to guide you through the next steps or resolve any specific questions."

        # General response generation
        return f"Processed input according to template instructions:\n\"{input_text.strip()}\"\nResponse successfully evaluated against active system prompt guidelines."
