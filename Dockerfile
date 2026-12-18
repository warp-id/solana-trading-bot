FROM denoland/deno:alpine

WORKDIR /app
COPY index.ts ui.js ./
RUN deno cache index.ts
EXPOSE 3000
CMD ["run", "--allow-net", "--allow-env", "--allow-read", "index.ts"]
