# Run Database Localy with Docker

my-portfolio-ai on  feature/rag-ai-sdk [!?] via  v22.21.1
❯ docker run --name postgres-portfolio -d \
 -p 127.0.0.1:5432:5432 \
 -v postgres-data:/var/lib/postgresql \
 -v "$PWD/postgres-password.txt:/run/secrets/postgres-password:ro" \
 -e POSTGRES_PASSWORD_FILE=/run/secrets/postgres-password \
 pgvector/pgvector:pg18
