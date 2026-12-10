import runBulkMutation from "../bulk-operation/bulk-mutation";
import runBulkQuery from "../bulk-operation/bulk-query";
import { PRODUCT_SET_MUTATION } from "../bulk-operation/product-set";

export default async function routes(fastify) {
  fastify.get("/", async () => {
    return { status: "ok" };
  });

  fastify.get("/products", async (request, reply) => {
    const products = await runBulkQuery();
    return reply.type("text/jsonl").send(products);
  });

  fastify.post("/product/create", async (request, reply) => {
    const rawJsonl = request.body;

    if (typeof rawJsonl !== "string" || !rawJsonl.trim()) {
      return reply.code(400).send({
        success: false,
        error: "Request body must be non-empty text/jsonl data",
      });
    }

    const fileBlob = new Blob([rawJsonl], { type: "text/jsonl" });
    const result = await runBulkMutation(fileBlob, PRODUCT_SET_MUTATION);

    return { success: true, bulkOperation: result };
  });
}