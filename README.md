# rea-remake-cli

The **CLI** of the rea-remake stack: analyze ANYTHING from the shell. Wraps [`rea-remake-anything`](https://github.com/youandinotai/rea-remake-anything) with JSON-first output and batch scanning.

## Install

```powershell
npm install
npm link          # puts `rea` on PATH
```

## Commands

```powershell
rea analyze  C:\samples\app.exe    # full report
rea detect   file.bin              # file type
rea strings  file.bin              # ASCII + UTF-16 strings
rea secrets  file.bin              # credentials / IOCs
rea entropy  file.bin              # entropy profile
rea batch    C:\samples            # recursive scan → *.rea.json + summary
rea version
```

All output is JSON. Never executes targets; reads bytes only.

## License

MIT
