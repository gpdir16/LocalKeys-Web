// R2에서 버전별, 언어별 업데이트 노트 가져오기
// URL 형식: /api/notes/{lang}/{version}
// 예: /api/notes/en/1.0.0 → 1.0.0/note-en.txt
// 예: /api/notes/ko/1.0.0 → 1.0.0/note-ko.txt

export async function onRequestGet(context) {
    const { lang, version } = context.params;

    // 언어 검증
    const validLangs = ['en', 'ko'];
    if (!validLangs.includes(lang?.toLowerCase())) {
        return new Response(
            JSON.stringify({
                error: "Invalid language",
                validLanguages: validLangs,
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
                }),
                {
                    status: 500,
                    headers: { "Content-Type": "application/json" },
                }
            );
        }

        // R2 버킷에서 언어별 note 파일 가져오기
        const r2Path = `${version}/note-${lang}.txt`;
        const object = await context.env.INSTALLER_BUCKET.get(r2Path);

        // 파일이 없는 경우
        if (!object) {
            return new Response(
                JSON.stringify({
                    error: "Note file not found",
                    version: version,
                    language: lang,
                    path: r2Path,
                }),
                {
                    status: 404,
                    headers: { "Content-Type": "application/json" },
                }
            );
        }

        // 텍스트 내용 읽기
        const noteText = await object.text();

        // 텍스트 응답
        return new Response(noteText, {
            status: 200,
            headers: {
                "Content-Type": "text/plain; charset=utf-8",
                "Cache-Control": "public, max-age=3600",
            },
        });
    } catch (error) {
        // R2 접근 오류 처리
        return new Response(
            JSON.stringify({
                error: "Failed to retrieve note",
                message: error.message,
            }),
            {
                status: 500,
                headers: { "Content-Type": "application/json" },
            }
        );
    }
}
