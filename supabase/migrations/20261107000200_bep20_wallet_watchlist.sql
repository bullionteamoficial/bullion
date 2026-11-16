-- BULLION public-only BEP20 wallet watchlist. All three addresses stay DISABLED
-- for payment orders until the operator verifies custody and approves go-live.
-- No spending key or recovery phrase is stored in this migration.
create unique index if not exists crypto_receive_addresses_lower_unique
  on public.crypto_receive_addresses (chain_id, lower(address));

insert into public.crypto_receive_addresses
  (chain_id,token_contract,address,label,is_enabled,is_assigned)
values
  (56,'0x55d398326f99059ff775485246999027b3197955','0x131C2aE56e200601027a16B1E5468Cf0eB470755','BULLION #1',false,false),
  (56,'0x55d398326f99059ff775485246999027b3197955','0x2de3082e6BB48Dee78Cb8F231fc69A99C04b0Df7','BULLION #2',false,false),
  (56,'0x55d398326f99059ff775485246999027b3197955','0x3a63D972a5d7FBA817A4abb2b63Fa7C8A89BDe30','BULLION #3',false,false)
on conflict (chain_id,address) do nothing;
