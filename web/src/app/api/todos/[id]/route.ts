/**
 * Single todo endpoints.
 *
 * PATCH  /api/todos/:id — update a todo (title or completed)
 * DELETE /api/todos/:id — delete a todo
 */
import { NextRequest, NextResponse } from "next/server";
import { todosRepository } from "@/lib/todos";
import { toTodoDto, type TodoDto } from "@/lib/types";
import { toHttpError, ValidationError, NotFoundError } from "@/lib/errors";
import { UpdateTodoSchema, TodoIdSchema } from "@/lib/validators";

const MAX_BODY_SIZE = 10 * 1024; // 10KB

interface Params {
  params: Promise<{ id: string }>;
}

interface UpdateResponse {
  data: TodoDto;
}

export async function PATCH(
  request: NextRequest,
  { params }: Params,
): Promise<NextResponse<UpdateResponse | ReturnType<typeof toHttpError>["body"]>> {
  try {
    const { id } = await params;
    
    // Validate ID
    const idParsed = TodoIdSchema.safeParse(id);
    if (!idParsed.success) {
      const httpErr = toHttpError(new ValidationError("Invalid todo ID"));
      return NextResponse.json(httpErr.body, { status: httpErr.status });
    }

    // Check body size
    const contentLength = request.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > MAX_BODY_SIZE) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "Request body too large" } },
        { status: 413 },
      );
    }

    const body = await request.json();
    const parsed = UpdateTodoSchema.safeParse(body);

    if (!parsed.success) {
      const details = parsed.error.issues.map((e) => ({
        path: e.path.join("."),
        message: e.message,
      }));
      const httpErr = toHttpError(new ValidationError("Invalid input", details));
      return NextResponse.json(httpErr.body, { status: httpErr.status });
    }

    const todo = await todosRepository.updateTodo(id, parsed.data);
    return NextResponse.json({ data: toTodoDto(todo) });
  } catch (err) {
    console.error("[API] PATCH /api/todos/:id failed:", err);
    if (err instanceof SyntaxError) {
      const httpErr = toHttpError(new ValidationError("Invalid JSON"));
      return NextResponse.json(httpErr.body, { status: httpErr.status });
    }
    const httpErr = toHttpError(err);
    return NextResponse.json(httpErr.body, { status: httpErr.status });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: Params,
): Promise<NextResponse> {
  try {
    const { id } = await params;
    
    // Validate ID
    const idParsed = TodoIdSchema.safeParse(id);
    if (!idParsed.success) {
      const httpErr = toHttpError(new ValidationError("Invalid todo ID"));
      return NextResponse.json(httpErr.body, { status: httpErr.status });
    }

    await todosRepository.deleteTodo(id);
    return new NextResponse(null, { status: 204 });
  } catch (err) {
    console.error("[API] DELETE /api/todos/:id failed:", err);
    const httpErr = toHttpError(err);
    return NextResponse.json(httpErr.body, { status: httpErr.status });
  }
}
