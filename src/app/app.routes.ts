import { Routes } from '@angular/router';
import { adminGuard } from './auth/admin.guard';
import { authGuard } from './auth/auth.guard';
import { LoginComponent } from './auth/login.component';
import { LandingRouteComponent } from './landing-route.component';
import { ShellComponent } from './layout/shell.component';

export const routes: Routes = [
	{
		path: 'login',
		component: LoginComponent
	},
	{
		path: '',
		component: ShellComponent,
		canActivate: [authGuard],
		children: [
			{
				path: '',
				pathMatch: 'full',
				component: LandingRouteComponent
			},
			{
				path: 'admin',
				canActivate: [adminGuard],
				loadChildren: () => import('./admin/admin.routes').then((routesModule) => routesModule.ADMIN_ROUTES)
			},
			{
				path: 'shop',
				loadChildren: () => import('./shop/shop.routes').then((routesModule) => routesModule.SHOP_ROUTES)
			}
		]
	},
	{
		path: '**',
		redirectTo: ''
	}
];
