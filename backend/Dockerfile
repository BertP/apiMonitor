FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Ensure openapi.yaml is accessible (mounted at /openapi.yaml in compose)
# We expect the mount at /openapi.yaml and will symlink or point to it

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
