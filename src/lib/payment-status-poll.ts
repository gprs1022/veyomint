export async function pollPaymentOrderStatus(params: {
  orderId: string;
  scope: "academy" | "store";
  intervalMs?: number;
  maxAttempts?: number;
}): Promise<{ paid: boolean; status?: string }> {
  const intervalMs = params.intervalMs ?? 3000;
  const maxAttempts = params.maxAttempts ?? 20;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    await new Promise((resolve) => {
      setTimeout(resolve, intervalMs);
    });
    const res = await fetch(
      `/api/payments/order-status?orderId=${encodeURIComponent(params.orderId)}&scope=${params.scope}`,
      { cache: "no-store" },
    );
    const json = (await res.json()) as {
      ok?: boolean;
      data?: { status?: string; accessGranted?: boolean };
    };
    if (res.ok && json.ok && json.data?.status === "PAID" && json.data.accessGranted) {
      return { paid: true, status: json.data.status };
    }
    if (res.ok && json.ok && json.data?.status === "FAILED") {
      return { paid: false, status: json.data.status };
    }
  }

  return { paid: false };
}