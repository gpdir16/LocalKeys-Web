export async function onRequestGet(context) {
    try {
        const LATEST_VERSION = "1.4.2";

        return new Response(JSON.stringify({
            version: LATEST_VERSION
        }), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        });
    } catch (error) {
        return new Response(JSON.stringify({
            error: "Failed to get version"
        }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        });
    }
}