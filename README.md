# AI-Admin-Console Guideline

# AI-Admin-Console Guideline

> [!IMPORTANT]
> **Development Environment Change Notice (Podman → Docker)**
>
> To standardize our team's development environment, we are switching from a **Podman**-based setup to a **Docker Engine**-based one.
>
> - **New Members**: Please follow the guide below from the beginning.
> - **Existing Podman Users**: Please refer to the `Migration Guide for Existing Podman Users` at the bottom of this document to switch your environment.

## Git Clone

```
cd existing_repo
git remote add origin https://gitlab.cyberlogitec.com/next-allegro/allegro-nx-ai/ai-admin-console.git
git branch -M main
git push -uf origin main
```

## 💻 Local Development Environment Setup Guide (WSL & Podman)

This guide walks you through setting up a container-based development environment using WSL (Windows Subsystem for Linux) and Podman on Windows.

> **Note:** While development is possible without WSL or Podman, setting up Podman Desktop is strongly recommended to ensure everyone works in the same environment. Since Podman requires WSL to run, you may need to request assistance from the CLT QIT team.

---

### 1\. Enable WSL Feature (Highly Recommended)

First, activate the features needed to run Linux on Windows.

- Press `Win` + `R` keys to open the Run dialog, enter `optionalfeatures`, or search for **'Turn Windows features on or off'** in the Start menu.

- Find and check the following two items in the list, then click **[OK]**:
  - **Windows Subsystem for Linux**
  - **Virtual Machine Platform**

  <img src="docs/assets/image-1-en.png" alt="Windows 기능 켜기/끄기" width="300">

- Once the installation is complete, **restart** your computer to apply the changes.

---

### 2\. Install WSL and Default Linux Distribution

Now install WSL through the Command Prompt (CMD). This process will automatically install Ubuntu distribution by default.

- Search for `cmd` in the Start menu, then select **'Run as administrator'**.
- In the opened Command Prompt window, enter the following command to proceed with the WSL installation:

<!-- end list -->

```bash
wsl --install
```

<img src="docs/assets/image.png" alt="wsl --install" width="600">

  * After the installation is complete, **restart** your computer again. After rebooting, you will be prompted to set up a Linux user account (username and password). Make sure to securely record this account information as it will be used within WSL.

---

### 3. Install Docker Engine in WSL

Instead of Podman Desktop, we will install and use Docker Engine directly within the WSL environment.

- Run WSL from Windows Terminal or CMD by entering `wsl` in the prompt.

- In the opened Ubuntu (WSL) terminal, enter the following commands in order to install Docker.

  ```bash
  # 1. Update package lists and install necessary packages
  sudo apt-get update
  sudo apt-get install -y ca-certificates curl

  # 2. Add Docker's official GPG key
  sudo install -m 0755 -d /etc/apt/keyrings
  sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  ```

  > [!TIP]
  > **If the `curl` command fails due to a firewall**
  > In environments like a VDI, the `curl` command above might fail due to a firewall. In that case, set up the GPG key manually as described below.

  > 1.  **Manually Download the GPG Key File**

  > ```
  >   * Open a web browser (like Chrome) in Windows and enter the following URL to download the file:
  >       * `https://download.docker.com/linux/ubuntu/gpg`
  >   * The file is usually saved as `gpg` in your Windows `Downloads` folder.
  > ```

  > 2.  **Copy the Downloaded File to WSL**

  > ```
  >   * In the WSL terminal, run the command below to copy the `gpg` file from your Windows Downloads folder to your WSL home directory.
  >   * Replace `<WINDOWS_USERNAME>` with your actual Windows username (e.g., `JohnDoe`).
  > ```

  > ```
  > <!-- end list -->
  > ```

  > ````
  > ```bash
  > cp /mnt/c/Users/<WINDOWS_USERNAME>/Downloads/gpg ~/
  > ```
  > ````

  > 3.  **Move the File**

  > ```
  >   * In the WSL terminal, run the following command to move the copied file to the correct location.
  > ```

  > ```
  > <!-- end list -->
  > ```

  > ````
  > ```bash
  > sudo mv ~/gpg /etc/apt/keyrings/docker.asc
  > ```
  > ````

  > ```
  > You can now continue from the `sudo chmod ...` command below.
  > ```

  ```bash
  # 3. Set permissions for the GPG key
  sudo chmod a+r /etc/apt/keyrings/docker.asc

  # 4. Set up the Docker repository
  echo
    "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu
    $(. /etc/os-release && echo "$VERSION_CODENAME") stable" |
    sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

  # 5. Install Docker Engine
  sudo apt-get update
  sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  ```

- **(Recommended) Use Docker commands without `sudo`**
  Add the current user to the `docker` group to avoid typing `sudo` every time.

  ```bash
  sudo usermod -aG docker $USER
  ```

  > **Note:** After running the command above, you must completely shut down and restart WSL for the changes to take effect. (Run `wsl --shutdown` in CMD, then run `wsl` again).

- **Verify Docker Installation**
  (After opening a new CMD window) run the following command in the WSL terminal to verify that Docker was installed and is running successfully.

  ```bash
  docker --version
  ```

---

### 4\. Prepare Development Container Environment

Prepare the container networks for project development.

#### 4.1. Create Container Network

- **Create Container Network**: Create a virtual network for containers to communicate with each other.

  ```bash
  docker network create ai_network
  ```

### 5\. VSCode Dev Container Setup and Launch

All preparations are now complete. Let's open the project inside a container using VSCode's Dev Container feature.

#### 5.1. Install and Configure Dev Containers Extension

- **Install Extension**: In the Extensions tab on the left side of VSCode, search for `Dev Containers` and install it.
- **Configure Docker Integration**: Ensure VSCode is correctly configured to use Docker.
  1.  Go to `File` > `Preferences` > `Settings` (Shortcut: `Ctrl` + `,`).
  2.  Enter `docker path` in the search box.
  3.  Confirm that the **Docker Path** entry is set to its default value, `docker`. (If you previously changed it to `podman`, please change it back).

#### 5.2. Run Dev Container

- **Open Command Palette**: Press `Ctrl` + `Shift` + `P` keys to open the VSCode command palette.

- **Open Folder in Container**: Search for `Dev Containers: Open Folder in Container...` and select it.

  <img src="docs/assets/image-10.png" alt="Dev Containers: Open Folder in Container" width="600">

- **Select Project Folder**: Choose the project folder you previously downloaded as `ai-admin-console`.

  <img src="docs/assets/image-15.png" alt="Select project folder" width="800">

- **Confirm Execution**: After a while, VSCode will read the `.devcontainer` settings and run the container. The existing window will switch to a window for running the container. When the container name appears, you are successfully connected.

  <img src="docs/assets/image-16.png" alt="Confirm container connection" width="600">

      Now all setup is complete.

  🚀 Start developing conveniently in an isolated container environment! 🚀

---

<details>
<summary><strong>How to Switch from Podman to Docker (Click to expand)</strong></summary>

### Migration Guide for Existing Podman Users

If you have already set up your development environment with Podman, you can safely switch to a Docker environment by following the steps below.

**1. Clean Up Existing Podman Environment**

- Run CMD or PowerShell as an administrator.
- Run the following command to stop and unregister the Podman Machine installed in WSL.
  ```bash
  wsl --unregister podman-machine-default
  ```
- Go to Windows `Settings > Apps > Installed apps` and uninstall **Podman Desktop**.

**2. Install Docker Engine and Network**

- Follow the **`3. Install Docker Engine in WSL`** guide above to install Docker.
- Follow the **`4.1. Create Container Network`** guide above to create the Docker network.

**3. Verify VSCode Settings**

- In VSCode settings (`Ctrl` + `,`), search for `docker path` and confirm the value is `docker`. If it was set to `podman`, you must change it back.

- In VSCode settings (`Ctrl` + `,`), search for `docker-compose` and change the value to `docker compose`.

  <img src="docs/assets/image-17.png" alt="update docker compose command" width="600">

**4. Relaunch the Development Environment**

- Follow the guide starting from **`5. VSCode Dev Container Setup and Launch`** to launch the Dev Container.

If you encounter any issues during migration, please do not hesitate to ask for help.

</details>
