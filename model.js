/* Single order ledger. Monetary values use integer US cents. */
'use strict';
const Ledger = (() => {
  const stages = ['paid', 'requested', 'refunded', 'kept'];
  const policies = {link:[100,0],code:[0,100],split:[50,50]};
  const names = ['Ada','Ben'];
  const price = 10000, discount = 1000, sale = price-discount;
  const goods = 5400, reverse = 800, commission = sale/10;
  function allocate(cents, weights) {
    const first = Math.round(cents * weights[0]/100);
    return [first,cents-first];
  }
  function row(id, stage, link, code, policy) {
    const clash = Boolean(link && code && link !== code);
    const w = clash ? policies[policy] : (link || code) === 'Ada' ? [100,0] : [0,100];
    const kept = stage === 'kept', returned = stage === 'refunded';
    const open = !kept && !returned;
    const paid = kept ? sale : 0, cost = kept ? goods : returned ? reverse : 0;
    const due = kept ? commission : 0;
    const held = open ? commission : 0;
    const net = allocate(paid,w), expenses = allocate(cost,w);
    const accrued = allocate(due,w), pending = allocate(held,w);
    return {id,stage,link,code,clash,open,paid,cost,due,held,
      partners:names.map((name,i)=>({
        name,weight:w[i]/100,closed:open?0:w[i]/100,retained:kept?w[i]/100:0,
        returned:returned?w[i]/100:0,sales:net[i],cost:expenses[i],due:accrued[i],
        held:pending[i],margin:net[i]-expenses[i]-accrued[i]
      }))};
  }
  function run(stage='paid',policy='code',fee=180) {
    if (!stages.includes(stage) || !Object.hasOwn(policies,policy) ||
        !Number.isInteger(fee) || fee<0 || fee>300) throw Error('Invalid scenario');
    const focus=row(1042,stage,'Ada','Ben',policy);
    const orders=Array.from({length:19},(_,i)=>row(1023+i,
      i===7 || i>=15 ? 'refunded':'kept', i<8?'Ada':'', i<8?'':'Ben', policy));
    orders.push(focus);
    const partners=names.map((name,i)=>{
      const total=key=>orders.reduce((s,o)=>s+o.partners[i][key],0);
      const fixed=i===0?11000:fee*100;
      return {name,closed:total('closed'),retained:total('retained'),returned:total('returned'),
        sales:total('sales'),cost:total('cost'),due:total('due'),held:total('held'),fixed,
        ceiling:total('margin'),contribution:total('margin')-fixed};
    });
    return {orders,focus,partners,stage,policy,fee,closed:orders.filter(o=>!o.open).length,
      sales:orders.reduce((s,o)=>s+o.paid,0),contribution:partners.reduce((s,p)=>s+p.contribution,0)};
  }
  function csv(m) {
    const fields = ['row_type','id','stage','link','code','policy','collected_usd','refund_usd',
      'retained_usd','variable_cost_usd','commission_held_usd','commission_due_usd',
      ...names.flatMap(n=>['weight','closed_orders','kept_orders','refunds','held_usd','due_usd','fixed_fee_usd','contribution_usd'].map(x=>n+'_'+x))];
    const usd = n=>(n/100).toFixed(2);
    const rows=m.orders.map(o=>['order',o.id,o.stage,o.link,o.code,m.policy,usd(sale),
      usd(o.stage==='refunded'?sale:0),usd(o.paid),usd(o.cost),usd(o.held),usd(o.due),
      ...o.partners.flatMap(p=>[p.weight,p.closed,p.retained,p.returned,usd(p.held),usd(p.due),'0.00',usd(p.margin)])]);
    rows.push(['weekly_fees','','','','',m.policy,...Array(6).fill('0.00'),
      ...m.partners.flatMap(p=>[0,0,0,0,'0.00','0.00',usd(p.fixed),usd(-p.fixed)])]);
    return [fields,...rows].map(r=>r.join(',')).join('\r\n')+'\r\n';
  }
  return {run,csv,stages,names,policies};
})();
if(typeof module!=='undefined') module.exports=Ledger;
