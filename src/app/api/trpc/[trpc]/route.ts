import { handleTrpcRequest } from "@/server/trpc/http-handler";

// tRPC endpoint for the browser (ADR-001). Queries use GET, mutations use POST.
const handler = (request: Request) => handleTrpcRequest(request);

export { handler as GET, handler as POST };
