import os
import sys
import argparse
import subprocess
from config import Config

def main():
    parser = argparse.ArgumentParser(description="GameHub Selenium Test Suite Runner")
    parser.add_argument("--suite", choices=["auth", "sync", "library", "gamercard", "social", "browse", "gaps", "all"], default="all", help="Target test suite")
    parser.add_argument("--browser", choices=["chrome", "edge"], default=Config.BROWSER, help="Browser selection")
    parser.add_argument("--headless", action="store_true", default=Config.HEADLESS, help="Run in headless background mode (default: headless)")
    parser.add_argument("--headed", action="store_true", default=False, help="Force visible browser window (overrides headless)")
    parser.add_argument("--slow-mo", type=float, default=Config.SLOW_MO, help="Delay in seconds between UI actions (0 for max speed)")
    parser.add_argument("--env", choices=["prod", "local"], default="prod", help="Target environment")
    parser.add_argument("--html", action="store_true", default=True, help="Generate HTML report in Test/reports")

    # Capture known arguments and allow extra pytest flags (like -k, -s, -x)
    args, extra_pytest_args = parser.parse_known_args()

    # Locate virtual environment pytest
    test_dir = os.path.dirname(os.path.abspath(__file__))
    is_windows = os.name == "nt"
    venv_dir = os.path.join(test_dir, "venv")
    
    if is_windows:
        pytest_bin = os.path.join(venv_dir, "Scripts", "pytest.exe")
    else:
        pytest_bin = os.path.join(venv_dir, "bin", "pytest")

    if not os.path.exists(pytest_bin):
        # Fallback to system pytest
        pytest_bin = "pytest"

    cmd = [pytest_bin, os.path.join(test_dir, "tests"), "-v"]

    if args.suite != "all":
        cmd.extend(["-m", args.suite])

    is_headless = False if args.headed else args.headless
    cmd.extend([f"--browser-name={args.browser}"])
    cmd.extend([f"--env={args.env}"])
    cmd.extend([f"--headless={'true' if is_headless else 'false'}"])
    cmd.extend([f"--slow-mo={args.slow_mo}"])

    if args.html:
        reports_dir = os.path.join(test_dir, "reports")
        os.makedirs(reports_dir, exist_ok=True)
        report_file = os.path.join(reports_dir, "test_report.html")
        cmd.extend([f"--html={report_file}", "--self-contained-html"])

    if extra_pytest_args:
        cmd.extend(extra_pytest_args)

    mode_label = "HEADLESS (Background)" if is_headless else "HEADED (Visible Browser)"
    print(f"\n=======================================================")
    print(f"  GameHub Selenium Test Runner")
    print(f"  Target: {args.env.upper()} | Browser: {args.browser.upper()} ({mode_label})")
    print(f"  Suite:  {args.suite.upper()}")
    print(f"=======================================================\n")

    return subprocess.call(cmd, cwd=test_dir)

if __name__ == "__main__":
    sys.exit(main())
