"""Zips the Windows program. First, from the repository folder:
  python3 tools/build.py
  npx @electron/packager app "Periodic Powder" --platform=win32 --arch=x64 --electron-version=45.8.2 --icon=app/icon.ico --asar --out=dist
  python3 tools/package.py "dist/Periodic Powder-win32-x64" Periodic-Powder-Windows.zip"""
import os, sys, zipfile
src, out = sys.argv[1:]
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
    for r, _, fs in os.walk(src):
        for f in fs:
            p = os.path.join(r, f); q = os.path.relpath(p, src)
            if q.startswith('locales') and f != 'en-US.pak': continue
            z.write(p, os.path.join('Periodic Powder', q))
    z.write('app/READ ME.txt', 'Periodic Powder/READ ME.txt')
print(zipfile.ZipFile(out).testzip() or 'zip ok')
