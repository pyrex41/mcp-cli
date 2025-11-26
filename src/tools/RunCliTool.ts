import { z } from 'zod';
import { spawnSync } from 'child_process';

export const RunCliToolSchema = z.object({
  args: z
    .array(z.string())
    .describe('Array of arguments to pass to the CLI tool (e.g., ["status"] for "git status")'),
});

export type RunCliInput = z.infer<typeof RunCliToolSchema>;

/**
 * Executes the CLI with provided arguments using spawnSync for safe argument passing
 */
export function executeRunCli(baseCli: string, input: RunCliInput): string {
  // Use spawnSync to pass arguments directly without shell interpolation
  // This prevents command injection and handles spaces/special chars correctly
  const result = spawnSync(baseCli, input.args, {
    encoding: 'utf-8',
    maxBuffer: 10 * 1024 * 1024, // 10MB buffer
  });

  if (result.error) {
    return formatSpawnError(result.error);
  }

  return formatResult(
    result.stdout || '',
    result.stderr || '',
    result.status ?? 0
  );
}

function formatResult(stdout: string, stderr: string, exitCode: number): string {
  const status = exitCode === 0 ? 'Success' : 'Error';
  return [
    `${status}:`,
    `Stdout: ${stdout}`,
    `Stderr: ${stderr || '(empty)'}`,
    `Exit code: ${exitCode}`,
  ].join('\n');
}

function formatSpawnError(error: Error): string {
  return [
    'Error:',
    `Stdout: `,
    `Stderr: `,
    `Exit code: unknown`,
    `Message: ${error.message}`,
  ].join('\n');
}
