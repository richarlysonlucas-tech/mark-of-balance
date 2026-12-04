FROM eclipse-temurin:21-jdk

WORKDIR /app
COPY Back-end/ Back-end/

RUN find Back-end -type f -name '*.java' -print0 \
    | xargs -0 javac --release 17 -encoding UTF-8 -d /app/out

ENV BIND_HOST=0.0.0.0
CMD ["sh", "-c", "exec java -cp /app/out integracao.ServidorIntegrado \"${PORT:-10000}\" /app/saves"]