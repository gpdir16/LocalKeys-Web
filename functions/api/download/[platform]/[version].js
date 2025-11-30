// R2 프록시 - 버전별 인스톨러 다운로드
// URL 형식: /api/download/{platform}/{version}
// 예: /api/download/macos/1.0.0 → LocalKeys-macOS-1.0.0.dmg

export async function onRequestGet(context) {
    const { platform, version } = context.params;

    // 플랫폼별 파일명 매핑
    const fileMap = {
        macos: {
            fileName: `LocalKeys-macOS-${version}.dmg`,
            contentType: "application/x-apple-diskimage",
        },
        windows: {
            fileName: `LocalKeys-Windows-${version}.exe`,
            contentType: "application/vnd.microsoft.portable-executable",
        },
    };

    const platformConfig = fileMap[platform?.toLowerCase()];

    // 유효하지 않은 플랫폼 처리
    if (!platformConfig) {
        return new Response(
            JSON.stringify({
                error: "Invalid platform",
                validPlatforms: ["macos", "windows"],
            }),
            {
                status: 400,
                headers: { "Content-Type": "application/json" },
            }
        );
    }

    // 버전 형식 검증 (x.x.x 형식)
    const versionRegex = /^\d+\.\d+\.\d+$/;
    if (!versionRegex.test(version)) {
        return new Response(
            JSON.stringify({
                error: "Invalid version format",
                expected: "x.x.x (e.g., 1.0.0)",
            }),
            {
                status: 400,
                headers: { "Content-Type": "application/json" },
            }
        );
    }

    try {
        // R2 버킷에서 파일 가져오기
        const object = await context.env.INSTALLER_BUCKET.get(platformConfig.fileName);

        // 파일이 없는 경우
        if (!object) {
            return new Response(
                JSON.stringify({
                    error: "File not found",
                    fileName: platformConfig.fileName,
                }),
                {
                    status: 404,
                    headers: { "Content-Type": "application/json" },
                }
            );
        }

        // 파일 다운로드 응답
        return new Response(object.body, {
            headers: {
                "Content-Type": platformConfig.contentType,
                "Content-Disposition": `attachment; filename="${platformConfig.fileName}"`,
                "Content-Length": object.size,
                "Cache-Control": "public, max-age=3600",
            },
        });
    } catch (error) {
        // R2 접근 오류 처리
        return new Response(
            JSON.stringify({
                error: "Failed to retrieve file",
                message: error.message,
            }),
            {
                status: 500,
                headers: { "Content-Type": "application/json" },
            }
        );
    }
}
