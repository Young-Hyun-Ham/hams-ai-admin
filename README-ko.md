# AI-Admin-Console Guideline

> [!IMPORTANT]
> **개발 환경 변경 안내 (Podman → Docker)**
>
> 팀 개발 환경 표준화를 위해 기존 **Podman** 기반 환경을 **Docker Engine** 기반으로 변경합니다.
>
> - **신규 입사자**: 아래 가이드를 처음부터 따라주세요.
> - **기존 Podman 사용자**: 가이드 하단의 `기존 Podman 사용자를 위한 마이그레이션 가이드`를 참고하여 환경을 전환해 주시기 바랍니다.

## Git Clone

```
cd existing_repo
git remote add origin https://gitlab.cyberlogitec.com/next-allegro/allegro-nx-ai/ai-admin-console.git
git branch -M develop
git push -uf origin develop
```

## 💻 로컬 개발 환경 설정 가이드 (WSL & Podman)

이 가이드는 Windows 환경에서 WSL(Windows Subsystem for Linux)과 Podman을 사용하여 컨테이너 기반의 개발 환경을 구축하는 과정을 안내합니다.

> **참고:** WSL이나 Podman이 없어도 개발이 불가능한 것은 아니지만, 모두 같은 환경에서 개발하기 위해서는 Podman Desktop을 설치하는 것이 필수로 권장됩니다. 그리고 Podman을 구동하기 위해서는 WSL이 필요하기 때문에 CLT의 QIT팀 담당자에게 요청 진행이 필요합니다.

---

### 1\. WSL 기능 활성화(필수 권장)

가장 먼저, Windows에서 Linux를 실행할 수 있도록 관련 기능을 활성화합니다.

- `Win` + `R` 키를 눌러 실행창을 열고 `optionalfeatures` 를 입력하거나, 시작 메뉴에서 \*\*'Windows 기능 켜기/끄기'\*\*를 검색하여 실행합니다.

- 목록에서 아래 두 항목을 찾아 체크하고 \*\*[확인]\*\*을 클릭합니다.
  - **Linux용 Windows 하위 시스템** (Windows Subsystem for Linux)
  - **가상 머신 플랫폼** (Virtual Machine Platform)

  <img src="docs/assets/image-1.png" alt="Windows 기능 켜기/끄기" width="300">

- 설치가 완료되면, 변경 사항을 적용하기 위해 컴퓨터를 **재시작**합니다.

---

### 2\. WSL 및 기본 Linux 배포판 설치

이제 명령 프롬프트(CMD)를 통해 WSL을 설치합니다. 이 과정에서 Ubuntu 배포판이 기본으로 함께 설치됩니다.

- 시작 메뉴에서 `cmd`를 검색한 뒤, \*\*'관리자 권한으로 실행'\*\*을 선택합니다.
- 열린 명령 프롬프트 창에 아래 명령어를 입력하여 WSL 설치를 진행합니다.

<!-- end list -->

```bash
wsl --install
```

- 설치가 완료되면 컴퓨터를 다시 **재시작**합니다. 재부팅 후 Linux 사용자 계정(사용자 이름 및 암호)을 설정하는 과정이 나타납니다. 이 계정 정보는 WSL 내부에서 사용되므로 잊지 않도록 안전하게 기록해 두세요.

---

### 3\. Install Docker Engine in WSL

Podman Desktop 대신, WSL 환경 내에 직접 Docker Engine을 설치하여 사용합니다.

- Windows 터미널 또는 CMD에서 WSL을 실행합니다. (명령 프롬프트에 `wsl` 입력)

- 열린 Ubuntu(WSL) 터미널에서 아래 명령어를 순서대로 입력하여 Docker를 설치합니다.

  ```bash
  # 1. 패키지 목록 업데이트 및 필수 패키지 설치
  sudo apt-get update
  sudo apt-get install -y ca-certificates curl

  # 2. Docker 공식 GPG 키 추가
  sudo install -m 0755 -d /etc/apt/keyrings
  sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  ```

  > [\!TIP]
  > **방화벽 문제로 `curl` 명령어가 실패하는 경우**

  > VDI 환경 등에서 방화벽 문제로 위 `curl` 명령어가 실패할 수 있습니다. 이 경우 아래 방법으로 GPG 키를 수동으로 설정해주세요.

  > 1.  **GPG 키 파일 수동 다운로드**

  > ```
  >   * Windows의 웹 브라우저(Chrome 등)를 열고 주소창에 아래 URL을 입력하여 파일을 다운로드합니다.
  >       * `https://download.docker.com/linux/ubuntu/gpg`
  >   * 파일은 보통 Windows의 `Downloads` 폴더에 `gpg`라는 이름으로 저장됩니다.
  > ```

  > 2.  **다운로드한 파일을 WSL로 복사**

  > ```
  >   * WSL 터미널에서 아래 명령어를 실행하여 Windows 다운로드 폴더에 있는 `gpg` 파일을 WSL 홈 디렉토리로 복사합니다.
  >   * `<WINDOWS_USERNAME>` 부분은 본인의 Windows 사용자 이름으로 변경해주세요. (예: `HongGilDong`)
  > ```

  > ````
  > ```bash
  > cp /mnt/c/Users/<WINDOWS_USERNAME>/Downloads/gpg ~/
  > ```
  > ````

  > 3.  **파일 이동 및 권한 설정**

  > ```
  >   * WSL 터미널에서 아래 명령어를 실행하여 복사한 파일을 올바른 위치로 옮깁니다.
  > ```

  > ````
  > ```bash
  > sudo mv ~/gpg /etc/apt/keyrings/docker.asc
  > ```
  > ````

  > 이제 아래 `sudo chmod ...` 명령어부터 이어서 진행하시면 됩니다.

  ```bash
  # 3. GPG 키 권한 설정
  sudo chmod a+r /etc/apt/keyrings/docker.asc

  # 3. Docker 저장소 설정
  echo \
    "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
    $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
    sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

  # 4. Docker Engine 설치
  sudo apt-get update
  sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  ```

- **(권장) `sudo` 없이 Docker 명령어 사용하기**
  매번 `sudo`를 입력하지 않도록 현재 사용자를 `docker` 그룹에 추가합니다.

  ```bash
  sudo usermod -aG docker $USER
  ```

  > **Note:** 위 명령어를 실행한 후에는 WSL을 완전히 종료했다가 다시 시작해야 변경 사항이 적용됩니다. (CMD에서 `wsl --shutdown` 후 다시 `wsl` 실행)

- **Docker 실행 확인**
  (CMD 창 새로 오픈 후) WSL 터미널에서 아래 명령어를 실행하여 Docker가 성공적으로 설치 및 실행되었는지 확인합니다.

  ```bash
  docker --version
  ```

---

### 4\. 개발용 컨테이너 환경 준비

프로젝트 개발에 필요한 컨테이너 이미지, 네트워크, 소스 코드를 미리 준비합니다.

#### 4.1. 컨테이너 이미지 및 네트워크 생성

- **Create Container Network**: 컨테이너 간 통신을 위한 가상 네트워크를 생성합니다.
  ```bash
  docker network create ai_network
  ```

### 5\. VSCode Dev Container 설정 및 실행

모든 준비가 끝났습니다. 이제 VSCode의 Dev Container 기능을 사용하여 컨테이너 내부에서 프로젝트를 열어보겠습니다.

#### 5.1. Dev Containers 확장 기능 설치 및 설정

- **확장 기능 설치**: VSCode 좌측의 확장(Extensions) 탭에서 `Dev Containers`를 검색하여 설치합니다.

  <img src="docs/assets/image-7.png" alt="VSCode Dev Container 설치" width="900">

#### 5.2. Dev Container 실행

- **명령 팔레트 열기**: `Ctrl` + `Shift` + `P` 키를 눌러 VSCode 명령어 팔레트를 엽니다.

- **컨테이너에서 폴더 열기**: `Dev Containers: Open Folder in Container...`를 검색하여 선택합니다.

  <img src="docs/assets/image-10.png" alt="Dev Containers: Open Folder in Container" width="600">

- **프로젝트 폴더 선택**: 앞서 `ai-admin-console`로 내려받은 현재 프로젝트 폴더를 선택합니다.

  <img src="docs/assets/image-15.png" alt="프로젝트 폴더를 선택" width="800">

- **실행 확인**: 잠시 후 VSCode가 `.devcontainer` 설정을 읽어 컨테이너를 실행합니다. 기존에 있던 창이 Container를 구동하기 위한 창으로 Switch 됩니다. 컨테이너 이름이 표시되면 성공적으로 연결된 것입니다.

  <img src="docs/assets/image-16.png" alt="컨테이너 연결 확인" width="600">

이제 모든 설정이 완료되었습니다.
🚀 격리된 컨테이너 환경에서 편리하게 개발을 시작하세요\! 🚀

---

<details>
<summary><strong>Podman에서 Docker로 변경하는 방법 (클릭하여 펼치기)</strong></summary>

### 기존 Podman 사용자를 위한 마이그레이션 가이드

이미 Podman으로 개발 환경을 설정한 경우, 아래 단계에 따라 Docker 환경으로 안전하게 전환할 수 있습니다.

**1. 기존 Podman 환경 정리**

- CMD 또는 PowerShell을 관리자 권한으로 실행합니다.
- 아래 명령어를 실행하여 WSL에 설치된 Podman Machine을 중지하고 등록을 해제합니다.
  ```bash
  wsl --unregister podman-machine-default
  ```
- Windows `설정 > 앱 > 설치된 앱`에서 **Podman Desktop**을 찾아 제거합니다.

**2. Docker Engine 설치**

- 위 **`3. Install Docker Engine in WSL`** 가이드를 따라 WSL에 Docker를 설치해 주세요.

- 위 **`4.1. Create Container Network`** 가이드를 따라 WSL에 Docker를 설치해 주세요.

**3. VSCode 설정 확인**

- VSCode 설정(`Ctrl` + `,`)에서 `docker path`를 검색하여 값이 `docker`로 되어 있는지 다시 한번 확인합니다. `podman`으로 설정되어 있었다면 반드시 `docker`로 변경해 주세요.

- VSCode 설정(`Ctrl` + `,`)에서 `docker-compose`를 검색하여 값을 `docker compose`로 수정해 주세요.

  <img src="docs/assets/image-17.png" alt="update command" width="600">

**4. 개발 환경 재실행**

- 위 **[4. Prepare Development Container Environment](https://www.google.com/search?q=%234-prepare-development-container-environment)** 부터 가이드가 필요한 부분을 실행하고, Dev Container를 실행합니다.

마이그레이션 중 문제가 발생하면 언제든지 문의해 주세요.

</details>
