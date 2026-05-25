/**
 * Todo list and create endpoints.
 *
 * GET  /api/todos — list all todos (createdAt DESC)
 * POST /api/todos — create a new todo
 */
import { NextRequest, NextResponse } from "next/server";
import { todosRepository } from "@/lib/todos";
import { toTodoDto, type TodoDto } from "@/lib/types";
import { toHttpError, ValidationError, DbUnavailableError } from "@/lib/errors";
import { CreateTodoSchema } from "@/lib/validators";

const MAX_BODY_SIZE = 10 * 1024; // 10KB

interface ListResponse {
  data: TodoDto[];
}

interface CreateResponse {
  data: TodoDto;
}

export async function GET(): Promise<NextResponse<ListResponse | ReturnType<typeof toHttpError>["body"]>> {
  try {
    const todos = await todosRepository.listTodos();
    return NextResponse.json({ data: todos.map(toTodoDto) });
  } catch (err) {
    console.error("[API] GET /api/todos failed:", err);
    const httpErr = toHttpError(new DbUnavailableError());
    return NextResponse.json(httpErr.body, { status: httpErr.status });
  }
}

export async function POST(
  request: NextRequest,
): Promise<NextResponse<CreateResponse | ReturnType<typeof toHttpError>["body"]>> {
  try {
    // Check body size
    const contentLength = request.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > MAX_BODY_SIZE) {
      return NextResponse.json(
        { error: { code: "VALIDATION_ERROR", message: "Request body too large" } },
        { status: 413 },
      );
    }

    const body = await request.json();
    const parsed = CreateTodoSchema.safeParse(body);

    if (!parsed.success) {
      const details = parsed.error.issues.map((e) => ({
        path: e.path.join("."),
        message: e.message,
      }));
      const httpErr = toHttpError(new ValidationError("Invalid input", details));
      return NextResponse.json(httpErr.body, { status: httpErr.status });
    }

    const todo = await todosRepository.createTodo({ title: parsed.data.title });
    return NextResponse.json({ data: toTodoDto(todo) }, { status: 201 });
  } catch (err) {
    console.error("[API] POST /api/todos failed:", err);
    if (err instanceof SyntaxError) {
      const httpErr = toHttpError(new ValidationError("Invalid JSON"));
      return NextResponse.json(httpErr.body, { status: httpErr.status });
    }
    const httpErr = toHttpError(err);
    return NextResponse.json(httpErr.body, { status: httpErr.status });
  }
}
