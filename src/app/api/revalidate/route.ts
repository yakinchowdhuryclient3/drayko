import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { paths, revalidateAll } = body;

    if (revalidateAll) {
      revalidatePath("/", "layout");
    }

    if (Array.isArray(paths)) {
      for (const path of paths) {
        revalidatePath(path);
      }
    }

    return NextResponse.json({
      success: true,
      revalidatedAll: !!revalidateAll,
      revalidated: paths || [],
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Revalidation failed" },
      { status: 500 }
    );
  }
}