# baseconv-cli

Convert integers between bases 2 and 36 from the command line. Output is grouped in blocks of four digits by default; use `--group 0` for an unbroken string.

```sh
node --experimental-strip-types src/cli.ts 255 --from 10 --to 16
```

Run the test suite with `npm test`. There are no runtime dependencies.
