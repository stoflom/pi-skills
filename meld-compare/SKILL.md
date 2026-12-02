---
name: meld-compare
description: Compare files visually using Meld GUI. Use when you need to see side-by-side differences between two files or need to manually review changes.
---

# Meld File Comparison

## Purpose

Meld is a visual file comparison tool that opens a GUI window with two files side-by-side, highlighting differences. Use this skill when you need to visually inspect file changes or compare content in a user-friendly way.

## Setup

Meld should be installed on your system. Install if not present:
```bash
sudo apt install meld    # Debian/Ubuntu
sudo pacman -S meld      # Arch
# or use your package manager
```

## Usage

### Compare Two Files

```bash
meld /path/to/file1 /path/to/file2
```

### Compare a File With a Git Version

Git history can be written to a temp file (verified working), compared with
`meld`, and cleaned up:

```bash
TMP=$(mktemp)
git show HEAD:<file> > "$TMP"
meld "$TMP" <file>   # or: meld <file> "$TMP"
rm -f "$TMP"
```

For staged vs HEAD:

```bash
TMP1=$(mktemp); TMP2=$(mktemp)
git show HEAD:<file> > "$TMP1"
git show :<file>    > "$TMP2"
meld "$TMP1" "$TMP2"
rm -f "$TMP1" "$TMP2"
```

Note: `meld` needs real, seekable files — do not rely on bash process-substitution
paths (`/dev/fd/NN`) as comparison targets; they will not open reliably.

### Compare Folders

```bash
meld <dir1> <dir2>          # folder comparison, recursive
```

### Compare With a Blank Pane

The special argument `@blank` may be used instead of a `<file>` argument:

```bash
meld @blank <file>            # file against empty pane
```

### Save a Merge Result

```bash
meld file1 file2 -o merged_output.txt
```

## Tips

- `meld --help` lists the supported options (`-L` label, `-n` new tab, `-o` output file, `--auto-merge`, `--diff`, ...). There is **no CLI filter flag**; filtering in folder comparisons is done via Meld's File Filters in the Preferences dialog.
- Meld can be configured via `~/.config/meld/meldpreferences.xml`
- Works best with text files (code, configs, logs)
