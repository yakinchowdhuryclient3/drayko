import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { paths, revalidateAll } = body;

    // ⭐ Revalidate ALL pages (layout theke — home, category, product, sob)
    if (revalidateAll) {
      revalidatePath("/", "layout");
    }

    // Specific paths
    if (Array.isArray(paths)) {
      for (const path of paths) {
        revalidatePath(path);
      }
    }

    if (!revalidateAll && (!paths || !Array.isArray(paths))) {
      return NextResponse.json(
        { error: "paths array or revalidateAll required" },
        { status: 400 }
      );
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