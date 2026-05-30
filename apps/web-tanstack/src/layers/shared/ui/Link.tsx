import { openLink } from '@tma.js/sdk-react'
import { Link as TanStackLink } from '@tanstack/react-router'
import { useCallback } from 'react'
import type { FC, MouseEventHandler, JSX } from 'react'

import { classNames } from '@/layers/shared/ui/classnames'

import './Link.css'

export interface LinkProps
  extends
    Omit<JSX.IntrinsicElements['a'], 'href'>,
    Pick<
      React.ComponentProps<typeof TanStackLink>,
      'to' | 'params' | 'search'
    > {}

export const Link: FC<LinkProps> = ({
  className,
  onClick: propsOnClick,
  to,
  params,
  search,
  ...rest
}) => {
  const onClick = useCallback<MouseEventHandler<HTMLAnchorElement>>(
    (e) => {
      propsOnClick?.(e)

      if (typeof to !== 'string') {
        return
      }

      const targetUrl = new URL(to, window.location.toString())
      const currentUrl = new URL(window.location.toString())
      const isExternal =
        targetUrl.protocol !== currentUrl.protocol ||
        targetUrl.host !== currentUrl.host

      if (isExternal) {
        e.preventDefault()
        openLink(targetUrl.toString())
      }
    },
    [to, propsOnClick],
  )

  return (
    <TanStackLink
      {...rest}
      to={to}
      params={params}
      search={search}
      onClick={onClick}
      className={classNames(className, 'link')}
    />
  )
}
