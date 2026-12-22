'use strict';
const byId = id=>document.getElementById(id);
const tell = (id,t)=>{byId(id).textContent=t};
const fmt = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const money = n=>fmt.format(n/100).replace('-','−');
const brief = n=>money(n).replace(/\.00$/,'');
const stages={
  paid:['Buyer pays $90','One checkout records both referrals.','Day 3','Commission on hold'],
  requested:['Buyer requests a return','The wallet is under review. No refund yet.','Day 9','Commission frozen'],
  refunded:['Buyer receives $90 back','The return is approved. Processing costs $8.','Day 16','Commission canceled'],
  kept:['Buyer keeps the wallet','The return window closes without a refund.','Day 30','Commission earned']
};
const selected = key=>document.querySelector('input[name="'+key+'"]:checked').value;
function readModel(){return Ledger.run(selected('stage'),selected('policy'),Number(byId('fee').value))}
function showOrder(m) {
  const f=m.focus, [a,b]=f.partners;
  const [event,note,when,label]=stages[m.stage];
  const amount=f.due+f.held;
  tell('event',event);tell('eventNote',note);tell('when',when);
  tell('commissionLabel',label);tell('commission',money(amount));
  tell('basis',m.stage==='refunded'?'$0 × 10%':'$90 × 10%');
  tell('aPay',money(a.held+a.due));tell('bPay',money(b.held+b.due));
  byId('ab').style.width=(amount?a.weight*100:0)+'%';
  byId('bb').style.width=(amount?b.weight*100:0)+'%';
  const rule={code:'Ben’s code wins. Ada gets an assist.',link:'Ada’s link wins. Ben gets an assist.',split:'Ada and Ben split one commission.'}[m.policy];
  const share={code:'Ben gets credit for the code. Ada’s review stays on file as an assist.',link:'Ada gets credit for the review. Ben’s code stays on file as an assist.',split:'Each of you gets half the credit for this one order.'}[m.policy];
  const eventText={paid:'We hold the fee until the return window closes.',requested:'The buyer asked for a return. Keep the fee on hold until we know the outcome.',refunded:'The full refund cancels the $9 hold. No money had gone out to either creator.',kept:'The wallet stayed with the buyer. The $9 is now payable.'}[m.stage];
  tell('explain',m.stage==='refunded'?eventText+' '+({code:'The $8 cost goes to Ben’s campaign.',link:'The $8 cost goes to Ada’s campaign.',split:'Each campaign absorbs $4.'}[m.policy]):rule+' '+eventText);
  tell('partnerNote','“Thanks for helping this buyer find the wallet. I’ve matched both referrals to order #1042. '+share+' '+({paid:'The $9 is pending until the return window closes.',requested:'The buyer opened a return. I’ll confirm the final amount when it closes.',refunded:'The buyer received a full refund before payout, so neither of you earns a commission. We cover the return costs.',kept:'The return window has closed. '+(m.policy==='split'?'You’ve each earned $4.50.':(m.policy==='link'?'Ada':'Ben')+' has earned $9.')}[m.stage])+'”');
  tell('spoken',event+'. '+label+' '+money(amount)+'. Ada '+money(a.held+a.due)+'. Ben '+money(b.held+b.due)+'. '+byId('explain').textContent);
}
function showWeek(m){
  const [a,b]=m.partners;
  tell('context',m.closed+' closed orders'+(m.focus.open?' and 1 pending':'')+' · '+brief(m.sales)+' in retained sales · '+money(m.contribution)+' after costs, commissions and placement fees.');
  const body=byId('figures');
  body.replaceChildren();
  for (const [label,k,s] of [['Orders closed','closed',0],['Refunds','returned',0],['Wallets kept','retained',0],['Retained sales','sales',1],['Product & returns','cost',-1],['Commission','due',-1],['Weekly fee','fixed',-1],['Contribution','contribution',1]]) {
    const tr=document.createElement('tr'), th=document.createElement('th');
    th.scope='row';th.textContent=label;tr.append(th);
    for(const v of [a[k],b[k],a[k]+b[k]]){
      const cell=document.createElement('td');
      cell.textContent=s?brief(v===0?0:s*v):String(v);
      if(v<0)cell.className='neg';
      tr.append(cell);
    }
    body.append(tr);
  }
  const scenario=(stage)=>Ledger.run(stage,m.policy,m.fee).partners[1].contribution;
  const kept=scenario('kept'),refunded=scenario('refunded');
  const swing=kept-refunded;
  tell('swingNote',swing===0?
    'Ada’s link gets all the credit. This order changes her result by $35 and leaves Ben’s unchanged.':
    (kept>0 && refunded<=0?'Yes. This one order decides whether Ben covers his fee. ': 'At this fee, the decision holds. ')+
    (m.policy==='code'?'His code carries the full '+money(swing)+' swing.':'Sharing credit halves the swing to '+money(swing)+' each.'));
  for(const [id,stage,n] of [['keep','kept',kept],['return','refunded',refunded]]){
    tell(id+'Value',(n>0?'+':'')+money(n));
    byId(id+'Value').classList.toggle('neg',n<0);
    byId(id+'Case').classList.toggle('chosen',m.stage===stage);
  }
  const profitable=b.contribution>0, even=b.contribution===0;
  tell('call',profitable?'Test both for another week.':even?'Renew Ada. Revisit Ben’s fee.':'Renew Ada. Renegotiate with Ben.');
  const rank=a.contribution>b.contribution?'Ada leads by '+money(a.contribution-b.contribution)+'.':a.contribution===b.contribution?'Both partners contribute equally.':'Ben leads by '+money(b.contribution-a.contribution)+'.';
  tell('why','Ben has '+(b.closed-a.closed)+' more closed orders and '+(b.returned-a.returned)+' more refunds than Ada. '+rank+' '+(profitable?'Both placements cover their fees.':even?'Ben’s placement just breaks even.':'Ben’s placement loses '+money(-b.contribution)+' at this fee.'));
  tell('feeLabel',brief(b.fixed));
  byId('fee').setAttribute('aria-valuetext',brief(b.fixed)+' per week');
  tell('limit','Ben breaks even at '+money(b.ceiling)+' per week. '+(profitable?'That leaves '+money(b.contribution)+' of headroom.':'A fee below that puts his placement in the black.'));
}
function render(){const m=readModel();showOrder(m);showWeek(m)}
document.querySelectorAll('input[type=radio]').forEach(el=>el.addEventListener('change',render));
byId('fee').addEventListener('input',()=>showWeek(readModel()));
byId('reset').addEventListener('click',()=>{
  for(const input of document.querySelectorAll('input[type=radio]'))input.checked=input.defaultChecked;
  byId('fee').value=byId('fee').defaultValue;
  render();
});
byId('download').addEventListener('click',()=>{
  const m=readModel(), url=URL.createObjectURL(new Blob([Ledger.csv(m)],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;
  a.download='fictional-wallet-orders-'+m.policy+'-'+m.stage+'-'+m.fee+'.csv';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
});
render();
