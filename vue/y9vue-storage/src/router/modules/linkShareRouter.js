const shareRouter = {
    path: '/linkShare',
    component: () => import('@/layouts/index.vue'),
    redirect: '/linkShare/index',
    name: 'linkShare',
    meta: {
        title: '直链分享',
        icon: 'ri-links-line',
        roles: ['user', 'reportManager', 'capacityManager', 'publicManager']
    },
    children: [
        {
            path: '/linkShare/index',
            component: () => import('@/views/linkShare/index.vue'),
            name: 'linkShareIndex',
            props: (route) => ({}),
            meta: {
                title: '直链分享',
                icon: 'ri-links-line'
            }
        }
    ]
};

export default shareRouter;
