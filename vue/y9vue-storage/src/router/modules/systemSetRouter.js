/*
 * @Author: yihong yihong@risesoft.net
 * @Date: 2025-07-03 14:42:03
 * @LastEditors: yihong yihong@risesoft.net
 * @LastEditTime: 2026-10-19 16:20:04
 * @FilePath: \y9-vue\y9vue-storage\src\router\modules\capacityRouter.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
const systemSetRouter = {
    path: '/system',
    component: () => import('@/layouts/index.vue'),
    redirect: '/system/manage',
    name: 'system',
    meta: {
        title: '系统设置',
        icon: 'ri-settings-3-line',
        roles: ['systemManager']
    },
    children: [
        {
            path: '/system/manage',
            component: () => import('@/views/System/index.vue'),
            name: 'systemIndex',
            meta: {
                title: '系统设置',
                icon: 'ri-settings-3-line'
            }
        }
    ]
};

export default systemSetRouter;
