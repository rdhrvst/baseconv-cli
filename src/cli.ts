import { pathToFileURL } from 'node:url';
import { BaseConversionError, convertInteger } from './base.ts';

interface CliOptions {
  value: string;
  from: number;
  to: number;
  group: number;
  upper: boolean;
  help: boolean;
}

const HELP = `Usage: baseconv <value> [options]

Convert an integer between bases 2 and 36.

Options:
  --from <base>   source base (default: 10)
  --to <base>     target base (default: 16)
  --group <size>  digit group size, 0 disables (default: 4)
  --upper         uppercase output digits
  -h, --help      show this help
`;

function readNumber(value: string, label: string): number {
  if (!/^\d+$/.test(value)) throw new BaseConversionError(`${label} must be an integer`);
  return Number(value);
}

function parseCli(argv: string[]): CliOptions {
  const options: CliOptions = { value: '', from: 10, to: 16, group: 4, upper: false, help: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '-h' || arg === '--help') {
      options.help = true;
      continue;
    }
    if (arg === '--upper') {
      options.upper = true;
      continue;
    }
    if (arg === '--from' || arg === '--to' || arg === '--group') {
      const next = argv[index + 1];
      if (next === undefined) throw new BaseConversionError(`${arg} needs a value`);
      if (arg === '--from') options.from = readNumber(next, 'from base');
      if (arg === '--to') options.to = readNumber(next, 'to base');
      if (arg === '--group') options.group = readNumber(next, 'group size');
      index += 1;
      continue;
    }
    if (arg.startsWith('--from=')) {
      options.from = readNumber(arg.slice(7), 'from base');
      continue;
    }
    if (arg.startsWith('--to=')) {
      options.to = readNumber(arg.slice(5), 'to base');
      continue;
    }
    if (arg.startsWith('--group=')) {
      options.group = readNumber(arg.slice(8), 'group size');
      continue;
    }
    if (arg.startsWith('-') && !/^-\d/.test(arg)) {
      throw new BaseConversionError(`unknown option: ${arg}`);
    }
    if (options.value !== '') throw new BaseConversionError('only one value can be converted at a time');
    options.value = arg;
  }
  return options;
}

export function run(argv: string[]): { code: number; output: string } {
  try {
    const options = parseCli(argv);
    if (options.help) return { code: 0, output: HELP };
    if (options.value === '') throw new BaseConversionError('value is required');
    const output = convertInteger(options.value, {
      from: options.from,
      to: options.to,
      group: options.group,
      upper: options.upper,
    });
    return { code: 0, output };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { code: 2, output: `error: ${message}` };
  }
}

export function main(argv: string[] = process.argv.slice(2)): number {
  const result = run(argv);
  if (result.output) console.log(result.output);
  return result.code;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main();
}
