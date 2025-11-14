export async function onRequestPost(context) {
    try {
        const { email, name } = await context.request.json();

        // 이메일 유효성 검사
        if (!email || !email.includes("@")) {
            return new Response(JSON.stringify({ error: "Please enter a valid email" }), { status: 400, headers: { "Content-Type": "application/json" } });
        }

        // 중복 확인
        const existing = await context.env.WAITLIST.get(email);
        if (existing) {
            return new Response(JSON.stringify({ error: "This email is already registered" }), { status: 409, headers: { "Content-Type": "application/json" } });
        }

        // KV에 저장 (key: email, value: 사용자 정보)
        const userData = {
            email,
            name: name || "",
            timestamp: new Date().toISOString(),
        };

        await context.env.WAITLIST.put(email, JSON.stringify(userData));

        return new Response(JSON.stringify({ success: true, message: "Thanks!" }), { status: 200, headers: { "Content-Type": "application/json" } });
    } catch (error) {
        return new Response(JSON.stringify({ error: "An error occurred" }), { status: 500, headers: { "Content-Type": "application/json" } });
    }
}
