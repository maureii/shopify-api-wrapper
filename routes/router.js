import runBulkQuery from "../service/bulk-query.js";
import runBulkMutation from "../service/bulk-mutation.js";
import { PRODUCT_SET_MUTATION } from "../service/product-set.js";


export default async function routes(fastify) {
    fastify.addContentTypeParser("text/jsonl", { parseAs: "string" }, (request, body, done) => {
    done(null, body);
  });
  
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