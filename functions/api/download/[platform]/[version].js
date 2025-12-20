// R2 프록시 - 버전별 인스톨러 다운로드
// URL 형식: /api/download/{platform}/{version}
// 예: /api/download/macos/1.0.0 → LocalKeys-macOS-1.0.0.dmg

export async function onRequestGet(context) {
    const { platform, version } = context.params;

    // 플랫폼별 파일명 매핑 (R2 경로: {version}/{fileName})
    const fileMap = {
        macos: {
            fileName: `LocalKeys-macOS-${version}.dmg`,
            r2Path: `${version}/LocalKeys-macOS-${version}.dmg`,
            contentType: "application/x-apple-diskimage",
        },
        windows: {
            fileName: `LocalKeys-Windows-${version}.exe`,
            r2Path: `${version}/LocalKeys-Windows-${version}.exe`,
            contentType: "application/vnd.microsoft.portable-executable",
        },
    };

    // 플랫폼명 정규화 (대소문자 무관)
    const normalizedPlatform = platform?.toLowerCase();
    const platformConfig = fileMap[normalizedPlatform];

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
        // R2 바인딩 확인
        if (!context.env || !context.env.INSTALLER_BUCKET) {
            return new Response(
                JSON.stringify({
                    error: "R2 bucket not configured",
                    debug: {
                        hasEnv: !!context.env,
                        envKeys: context.env ? Object.keys(context.env) : [],
                        hint: "INSTALLER_BUCKET binding이 Cloudflare Pages Settings에서 설정되어 있는지 확인하세요",
                    },
                }),
                {
                    status: 500,
                    headers: { "Content-Type": "application/json" },
                }
            );
        }

        // R2 버킷에서 파일 가져오기 (대소문자 변형 시도)
        let object = await context.env.INSTALLER_BUCKET.get(platformConfig.r2Path);
        
        // windows 파일의 경우 소문자 변형도 시도
        if (!object && normalizedPlatform === 'windows') {
            const r2PathLowercase = `${version}/LocalKeys-windows-${version}.exe`;
            object = await context.env.INSTALLER_BUCKET.get(r2PathLowercase);
        }

        // 파일이 없는 경우
        if (!object) {
            return new Response(
                JSON.stringify({
                    error: "File not found",
                    attemptedPaths: normalizedPlatform === 'windows' 
                        ? [platformConfig.r2Path, `${version}/LocalKeys-windows-${version}.exe`]
                        : [platformConfig.r2Path],
                    hint: "R2 버킷에 해당 경로에 파일이 업로드되어 있는지 확인하세요",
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
