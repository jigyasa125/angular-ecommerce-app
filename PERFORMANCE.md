# Performance Notes

1. The shop shell uses `@defer` around the routed storefront content so the heavier product UI is not rendered until the shop route is active.
2. The product catalogue is backed by a signal store, so live stock updates do not require a refetch or a full list rebuild.
3. The catalogue card component is `OnPush`, which keeps large grids cheap when only one product's stock badge changes.
4. Checkout and cart state persist in `localStorage`, which removes unnecessary network work and keeps the cart available after refresh.
5. Shared admin and storefront stores are singleton services, which avoids duplicate state copies and keeps order/product updates consistent across routes.

Evidence note: the Lighthouse screenshot requested in the brief still needs to be captured against a running app route.
