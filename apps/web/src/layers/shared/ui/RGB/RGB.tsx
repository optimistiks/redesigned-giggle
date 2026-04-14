import type { RGB as RGBType } from '@tma.js/sdk-react';
import type { FC } from 'react';
import type { HTMLAttributes } from 'react';

import { bem } from '@/layers/shared/ui/bem';
import { classNames } from '@/layers/shared/ui/classnames';

import './RGB.css';

const [b, e] = bem('rgb');

export type RGBProps = HTMLAttributes<HTMLSpanElement> & {
  color: RGBType;
};

export const RGB: FC<RGBProps> = ({ color, className, ...rest }) => (
  <span {...rest} className={classNames(b(), className)}>
    <i className={e('icon')} style={{ backgroundColor: color }} />
    {color}
  </span>
);
