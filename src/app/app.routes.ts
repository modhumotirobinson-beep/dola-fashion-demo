import { Routes } from '@angular/router';

const T = (t: string) => `${t} — Dola Fashion`;
export const routes: Routes = [
  { path: '', title: 'Dola Fashion — Your Style. Your Size. Your Identity.', loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent) },
  { path: 'shop', title: T('Shop'), loadComponent: () => import('./features/shop/shop.component').then((m) => m.ShopComponent) },
  { path: 'product/:id', title: T('Product'), loadComponent: () => import('./features/product/product.component').then((m) => m.ProductComponent) },
  { path: 'designs', title: T('Design Gallery'), loadComponent: () => import('./features/designs/designs.component').then((m) => m.DesignsComponent) },
  { path: 'custom-tailoring', title: T('Custom Tailoring'), loadComponent: () => import('./features/tailoring/tailoring.component').then((m) => m.TailoringComponent) },
  { path: 'collections', title: T('Collections'), loadComponent: () => import('./features/pages/collections.component').then((m) => m.CollectionsComponent) },
  { path: 'book', title: T('Book Home Measurement'), loadComponent: () => import('./features/book/book.component').then((m) => m.BookComponent) },
  { path: 'measure-lab', title: T('Measurement demo'), loadComponent: () => import('./features/measure/measure-lab.component').then((m) => m.MeasureLabComponent) },
  { path: 'bag', title: T('Bag'), loadComponent: () => import('./features/bag/bag.component').then((m) => m.BagComponent) },
  { path: 'checkout', title: T('Checkout'), loadComponent: () => import('./features/bag/checkout.component').then((m) => m.CheckoutComponent) },
  { path: 'tracking', title: T('Track your order'), loadComponent: () => import('./features/tracking/tracking.component').then((m) => m.TrackingComponent) },
  { path: 'outlet', title: T('Outlet'), loadComponent: () => import('./features/pages/outlet.component').then((m) => m.OutletComponent) },
  { path: 'contact', title: T('Contact'), loadComponent: () => import('./features/pages/contact.component').then((m) => m.ContactComponent) },
  { path: 'faq', title: T('FAQ'), loadComponent: () => import('./features/pages/faq.component').then((m) => m.FaqComponent) },
  { path: 'measure-guide', title: T('Measure guide'), loadComponent: () => import('./features/pages/measure-guide.component').then((m) => m.MeasureGuideComponent) },
  { path: 'about', title: T('Our story'), data: { key: 'our-story' }, loadComponent: () => import('./features/pages/policy.component').then((m) => m.PolicyComponent) },
  { path: 'privacy', title: T('Privacy'), data: { key: 'privacy' }, loadComponent: () => import('./features/pages/policy.component').then((m) => m.PolicyComponent) },
  { path: 'terms', title: T('Terms'), data: { key: 'terms' }, loadComponent: () => import('./features/pages/policy.component').then((m) => m.PolicyComponent) },
  { path: 'returns', title: T('Return & Exchange'), data: { key: 'returns' }, loadComponent: () => import('./features/pages/policy.component').then((m) => m.PolicyComponent) },
  { path: 'delivery', title: T('Delivery'), data: { key: 'delivery-policy' }, loadComponent: () => import('./features/pages/policy.component').then((m) => m.PolicyComponent) },
  { path: 'admin', title: T('Admin dashboard'), loadComponent: () => import('./features/portal/admin.component').then((m) => m.AdminComponent) },
  { path: 'account', title: T('My account'), loadComponent: () => import('./features/portal/account.component').then((m) => m.AccountComponent) },
  { path: 'staff', title: T('Staff portal'), loadComponent: () => import('./features/portal/staff.component').then((m) => m.StaffComponent) },
  { path: 'pos', title: T('Outlet POS'), loadComponent: () => import('./features/portal/pos.component').then((m) => m.PosComponent) },
  { path: 'demo-notes', title: T('Demo notes'), loadComponent: () => import('./features/pages/demo-notes.component').then((m) => m.DemoNotesComponent) },
  { path: '**', title: T('Page not found'), loadComponent: () => import('./features/pages/not-found.component').then((m) => m.NotFoundComponent) }
];
