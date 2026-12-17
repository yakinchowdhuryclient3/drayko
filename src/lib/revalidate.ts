export async function revalidateSite() {
  try {
    await fetch("/api/revalidate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        revalidateAll: true,
        paths: ["/", "/sale"],
      }),
    });
  } catch (error) {
    console.error("Revalidation failed:", error);
  }
}