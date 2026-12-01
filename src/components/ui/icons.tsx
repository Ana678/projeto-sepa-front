/** Ícones Material Symbols (Rounded), fonte servida pelo próprio app (funciona offline). Catálogo: https://fonts.google.com/icons?icon.style=Rounded */
import type { MaterialSymbol } from 'material-symbols'
import type { CSSProperties } from 'react'
import { cn } from '../../lib/utils'

export interface IconProps {
  size?: number
  fill?: boolean
  className?: string
}

export function Icon({ name, size = 20, fill = false, className }: IconProps & { name: MaterialSymbol }) {
  const style: CSSProperties = {
    fontSize: size,
    width: size,
    height: size,
    fontVariationSettings: `'FILL' ${fill ? 1 : 0}, 'wght' 400, 'GRAD' 0, 'opsz' ${Math.min(Math.max(size, 20), 48)}`,
  }
  return (
    <span className={cn('material-symbols-rounded shrink-0 overflow-hidden select-none', className)} style={style}>
      {name}
    </span>
  )
}

export type IconComponent = (props: IconProps) => React.JSX.Element

export const IconDashboard: IconComponent = (props) => <Icon name="dashboard" {...props} />
export const IconPerson: IconComponent = (props) => <Icon name="person" {...props} />
export const IconLightMode: IconComponent = (props) => <Icon name="light_mode" {...props} />
export const IconDarkMode: IconComponent = (props) => <Icon name="dark_mode" {...props} />
export const IconCalendar: IconComponent = (props) => <Icon name="calendar_month" {...props} />
export const IconMonthlyForms: IconComponent = (props) => <Icon name="folder_open" {...props} />
export const IconFillForm: IconComponent = (props) => <Icon name="edit_square" {...props} />
export const IconSessionRecord: IconComponent = (props) => <Icon name="clinical_notes" {...props} />
export const IconReview: IconComponent = (props) => <Icon name="fact_check" {...props} />
export const IconServiceUsers: IconComponent = (props) => <Icon name="group" {...props} />
export const IconClearance: IconComponent = (props) => <Icon name="task" {...props} />
export const IconReports: IconComponent = (props) => <Icon name="pie_chart" {...props} />
export const IconKey: IconComponent = (props) => <Icon name="key" {...props} />

export const IconSuccess: IconComponent = (props) => <Icon name="check_circle" {...props} />
export const IconPending: IconComponent = (props) => <Icon name="schedule" {...props} />
export const IconCancel: IconComponent = (props) => <Icon name="cancel" {...props} />
export const IconWarning: IconComponent = (props) => <Icon name="warning" {...props} />
export const IconError: IconComponent = (props) => <Icon name="error" {...props} />
export const IconInfo: IconComponent = (props) => <Icon name="info" {...props} />
export const IconNeutral: IconComponent = (props) => <Icon name="do_not_disturb_on" {...props} />

export const IconAdd: IconComponent = (props) => <Icon name="add_circle" {...props} />
export const IconDelete: IconComponent = (props) => <Icon name="delete" {...props} />
export const IconSave: IconComponent = (props) => <Icon name="save" {...props} />
export const IconSend: IconComponent = (props) => <Icon name="send" {...props} />
export const IconSearch: IconComponent = (props) => <Icon name="search" {...props} />
export const IconChevronRight: IconComponent = (props) => <Icon name="chevron_right" {...props} />
export const IconArrowForward: IconComponent = (props) => <Icon name="arrow_forward" {...props} />
export const IconArrowBack: IconComponent = (props) => <Icon name="arrow_back" {...props} />
