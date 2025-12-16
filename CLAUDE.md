# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

LocalKeys의 마케팅 웹사이트 및 Cloudflare Pages 기반 백엔드 API.
- 정적 사이트: 다국어 지원 (영어/한국어)
- Cloudflare Functions: R2 버킷 연동 인스톨러 다운로드/업데이트 노트 제공

## 아키텍처

### 디렉토리 구조

```
dist/                   # 정적 사이트 배포 파일
├── index.html          # 영어 랜딩 페이지
├── style.css           # 전역 스타일시트 (다크모드 고정)
├── common.js           # 언어 감지 및 알림 로직
├── assets/             # 이미지, 폰트, 아이콘
├── guide/              # 영어 가이드 문서
├── pricing/            # 영어 가격 페이지
├── update/             # 업데이트 다운로드 페이지
└── ko/                 # 한국어 버전 (구조 동일)
    ├── index.html
    ├── guide/
    ├── pricing/
    └── update/

functions/api/          # Cloudflare Functions (서버리스 백엔드)
├── version.js          # GET /api/version - 최신 버전 정보
├── download/
│   └── [platform]/[version].js  # GET /api/download/{platform}/{version}
└── notes/
    └── [lang]/[version].js      # GET /api/notes/{lang}/{version}
```

### Cloudflare Functions API

**1. 버전 조회**
- 엔드포인트: `GET /api/version`
- 역할: 최신 버전 번호 반환
- 버전 업데이트 시: `functions/api/version.js`의 `LATEST_VERSION` 상수 수정

**2. 인스톨러 다운로드**
- 엔드포인트: `GET /api/download/{platform}/{version}`
- 플랫폼: `macos`, `windows`
- R2 경로: `{version}/LocalKeys-{Platform}-{version}.{ext}`
- R2 바인딩 필요: `INSTALLER_BUCKET`

**3. 업데이트 노트**
- 엔드포인트: `GET /api/notes/{lang}/{version}`
- 언어: `en`, `ko`
- R2 경로: `{version}/note-{lang}.txt`
- R2 바인딩 필요: `INSTALLER_BUCKET`

## 다국어 지원

영어(`dist/`)와 한국어(`dist/ko/`) 버전은 독립적으로 관리되지만 구조와 기능이 완전히 일치해야 함.

**언어 감지 로직 (`common.js`)**
- 브라우저 언어 설정 감지 (`navigator.language`)
- 현재 페이지 언어와 다를 경우 자동 알림 표시
- 모든 페이지에 언어 전환 알림창 포함

**페이지 수정 시 필수 작업**
- 영어 페이지 수정 시 → 한국어 페이지도 동일하게 수정
- 새로운 섹션 추가 시 → 양쪽 언어 버전 모두 추가
- 번역은 정확한 의미 전달 우선 (직역 아님)

## 스타일 가이드

**디자인 원칙**
- 다크모드 고정 (`#0f0f0f` 배경)
- VSCode 스타일 탭 네비게이션
- 효과 없음 (그림자, 애니메이션 제외)
- D2Coding 폰트 사용 (모노스페이스)

**CSS 변수**
- `--color-border: #2d2d2d` - 메인 보더 색상

**주요 컴포넌트 높이**
- 대부분의 인터랙티브 요소: 44px 기준
- 새 요소 추가 시 기존 스타일 일관성 유지

## 배포 환경

Cloudflare Pages 배포:
- 빌드 디렉토리: `dist/`
- 환경 변수: 없음 (정적 사이트)
- R2 바인딩: `INSTALLER_BUCKET` (Functions에서 사용)

## 버전 업데이트 프로세스

1. `functions/api/version.js`의 `LATEST_VERSION` 수정
2. R2 버킷에 새 버전 파일 업로드:
   - `{version}/LocalKeys-macOS-{version}.dmg`
   - `{version}/LocalKeys-Windows-{version}.exe`
   - `{version}/note-en.txt`
   - `{version}/note-ko.txt`
3. 변경사항 커밋 및 Cloudflare Pages 자동 배포

## 코드 수정 시 주의사항

- SVG 하드코딩 금지 → 필요한 아이콘은 외부 파일로 요청
- 프론트엔드 표시 텍스트는 영어로 작성
- 코드 주석은 한국어로 작성
- 기존 코드 스타일 준수 (들여쓰기, 구조 등)
- nodemon 사용 중이므로 서버 재시작 명령 불필요
