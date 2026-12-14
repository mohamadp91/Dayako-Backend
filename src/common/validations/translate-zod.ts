import type { ZodError } from 'zod'

import type { Translate } from '@common/i18n'

type Issue = ZodError['issues'][number]

function keyFor(issue: Issue): string {
  if (issue.message.startsWith('errors.')) return issue.message
  switch (issue.code) {
    case 'too_big':
      return 'errors.validation.tooBig'
    case 'too_small':
      return 'errors.validation.tooSmall'
    case 'invalid_type':
      return 'errors.validation.invalidType'
    case 'invalid_format':
      return 'errors.validation.invalidFormat'
    case 'invalid_value':
      return 'errors.validation.invalidFieldValue'
    case 'unrecognized_keys':
      return 'errors.validation.unknownField'
    default:
      return 'errors.validation.invalidInput'
  }
}

export function translateZodIssues(issues: readonly Issue[], t: Translate): string[] {
  return issues.map((issue) => {
    const path = issue.path.map(String).join('.')
    const args: Record<string, unknown> = { path }
    if (issue.code === 'too_big') args.maxLength = Number(issue.maximum)
    if (issue.code === 'too_small') args.minLength = Number(issue.minimum)
    if (issue.code === 'unrecognized_keys') args.path = issue.keys.join(', ')

    const text = t(keyFor(issue), args)
    return path && !text.includes(path) ? `${path}: ${text}` : text
  })
}
