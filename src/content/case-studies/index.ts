import type { MDXProps } from 'mdx/types';
import type { ComponentType } from 'react';
import type { ProjectSlug } from '../types';
import BaseNeo from './base-neo.mdx';
import Broker from './broker-management-system.mdx';
import Avo from './janashakthi-avo.mdx';
import Lolc from './lolc-customer-portal.mdx';

export const caseStudies: Record<ProjectSlug, ComponentType<MDXProps>> = {
  'broker-management-system': Broker,
  'janashakthi-avo': Avo,
  'lolc-customer-portal': Lolc,
  'base-neo': BaseNeo,
};
