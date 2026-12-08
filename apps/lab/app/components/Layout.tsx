import SiteLayout from '@hideo54/ui/components/SiteLayout';
import type { ComponentProps } from 'react';

const Layout = (
    props: Omit<ComponentProps<typeof SiteLayout>, 'siteName' | 'description'> &
        Partial<Pick<ComponentProps<typeof SiteLayout>, 'description'>>,
) => (
    <SiteLayout
        description='単独でリリースするほどでもない小さな制作物を公開しています。'
        siteName='hideo54 Lab'
        {...props}
    />
);

export default Layout;
