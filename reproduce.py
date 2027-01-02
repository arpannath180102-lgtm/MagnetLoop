"""Rebuild the offline lab and check its published examples."""
from pathlib import Path
import os, subprocess, sys
root = Path(__file__).resolve().parent
os.environ.update(OPENBLAS_NUM_THREADS='1', OMP_NUM_THREADS='1', MKL_NUM_THREADS='1', PYTHONUTF8='1', MPLBACKEND='Agg')
if not __debug__ or os.getenv('PYTHONOPTIMIZE'):
    raise SystemExit('Run with Python assertions enabled.')
def run(*cmd, folder=root):
    print('Running', *cmd, flush=True)
    subprocess.run(cmd, cwd=folder, check=True)
if __name__ == '__main__':
    for script in ['build.py','verify.py','verify_circuit.py','verify_economics.py','verify_reuse.py','verify_risk.py','verify_sle14.py','verify_reactor15.py','verify_plant16.py','verify_finance17.py','verify_environment18.py','verify19.py','test.js']:
        run('node' if script.endswith('.js') else sys.executable,script,folder=root/'lab')
    for script in ['scripts/audit_data.py','scripts/figures.py','scripts/check_release.py']:
        run(sys.executable,script)
