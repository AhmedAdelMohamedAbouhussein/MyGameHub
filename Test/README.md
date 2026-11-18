# GameHub Selenium Test Automation Suite (Python)

Automated end-to-end testing suite for GameHub using **Python, Selenium WebDriver, and Pytest**.

All configuration (browser options, headless vs visible mode, timeouts, URLs) is controlled in Python:
* [Test/config.py](file:///c:/Users/aa591/Documents/Website/Test/config.py): Core configurations (`HEADLESS = False` default).
* [Test/run_tests.py](file:///c:/Users/aa591/Documents/Website/Test/run_tests.py): Main Python runner with CLI arguments.
* [Test/conftest.py](file:///c:/Users/aa591/Documents/Website/Test/conftest.py): Pytest WebDriver fixtures.
* [Test/run_tests.sh](file:///c:/Users/aa591/Documents/Website/Test/run_tests.sh): Minimal bash wrapper delegating straight to `run_tests.py`.

---

## 🚀 How to Run (Visible Browser by Default)

### Option A: From Git Bash / Terminal
```bash
./Test/run_tests.sh
```

### Option B: Using Python directly
```powershell
python Test/run_tests.py
```

*(Both commands automatically launch a visible Chrome window!)*

---

## ⚙️ Available Python CLI Flags

* **Run a specific suite (e.g. Auth & OTP)**:
  ```bash
  ./Test/run_tests.sh --suite auth
  ```
  *(Options: `auth`, `sync`, `library`, `gamercard`, `social`, `all`)*

* **Run in headless background mode**:
  ```bash
  ./Test/run_tests.sh --headless
  ```

* **Target local development server (`http://localhost:5173`)**:
  ```bash
  ./Test/run_tests.sh --env local
  ```

* **Run using Microsoft Edge**:
  ```bash
  ./Test/run_tests.sh --browser edge
  ```
