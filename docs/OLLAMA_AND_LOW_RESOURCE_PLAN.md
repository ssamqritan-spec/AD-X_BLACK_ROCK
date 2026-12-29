# Shared Ollama and low-resource plan

Use one Ollama server and one loaded model shared by all agents. Keep the model
client in `backend/app/intelligence/ollama_client.py`. Agents call the client through
a shared service; they do not create their own model server or load duplicate weights.

For a 4 GB RAM simulation:
- Start with one model request at a time.
- Keep API and worker concurrency low.
- Use Python for deterministic work instead of asking the LLM to do everything.
- Limit prompt/context size and response length.
- Avoid running large browser automation or multiple heavy services concurrently.
- Make Ollama optional so non-AI API features still work if it is offline.
