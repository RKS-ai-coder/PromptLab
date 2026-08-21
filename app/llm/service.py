from langchain_google_genai import ChatGoogleGenerativeAI

from app.core.config import settings


class LLMService:

    def __init__(self):
        self.llm = ChatGoogleGenerativeAI(
            model=settings.LLM_MODEL,
            temperature=0,
            google_api_key=settings.LLM_API_KEY,
        )

    async def generate(
        self,
        prompt: str,
        input_text: str,
    ) -> str:

        response = await self.llm.ainvoke(
            [
                ("system", prompt),
                ("human", input_text),
            ]
        )

        return response.content