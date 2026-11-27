const openApiSpec = {
  openapi: "3.0.0",
  info: { title: "E-Commerce Security Lab API", version: "3.0.0" },
  paths: {
    "/api/v1/auth/login": {
      post: {
        summary: "User login",
        requestBody: {
          content: {
            "application/json": {
              schema: { type: "object", properties: { username: { type: "string" }, password: { type: "string" } } }
            }
          }
        },
        responses: { "200": { description: "OK" } }
      }
    },
    "/api/v1/products": {
      get: {
        summary: "List or search products",
        parameters: [{ name: "q", in: "query", required: false, schema: { type: "string" } }],
        responses: { "200": { description: "OK" } }
      }
    },
    "/api/v1/products/{id}/reviews": {
      post: {
        summary: "Add product review",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          content: {
            "application/json": {
              schema: { type: "object", properties: { username: { type: "string" }, comment: { type: "string" } } }
            }
          }
        },
        responses: { "201": { description: "Created" } }
      }
    },
    "/api/v1/users/{id}": {
      get: {
        summary: "Get user profile",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "OK" } }
      }
    },
    "/api/v1/orders": {
      post: {
        summary: "Place a new order",
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  user_id: { type: "integer" },
                  items: { type: "array", items: { type: "object" } },
                  total_price: { type: "number" }
                }
              }
            }
          }
        },
        responses: { "201": { description: "Created" } }
      }
    },
    "/api/v1/admin/users": {
      get: {
        summary: "Admin list all users",
        responses: { "200": { description: "OK" } }
      }
    }
  }
};

module.exports = openApiSpec;
