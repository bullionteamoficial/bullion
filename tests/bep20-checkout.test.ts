import assert from 'node:assert/strict'
import test from 'node:test'
import { ERC20_TRANSFER_TOPIC, tokenUnits, verifyBep20Transfer } from '../lib/crypto/verify-bep20'

const token = '0x' + 'a'.repeat(40)
const recipient = '0x' + 'b'.repeat(40)
const hash = '0x' + 'c'.repeat(64)
const padded = '0x' + '0'.repeat(24) + 'b'.repeat(40)
const amount = tokenUnits('49.00', 18)
const receipt = {
  status: '0x1',
  blockNumber: '0x64',
  transactionHash: hash,
  logs: [{ address: token, topics: [ERC20_TRANSFER_TOPIC, '0x' + '0'.repeat(64), padded], data: '0x' + amount.toString(16).padStart(64,'0'), logIndex: '0x0' }],
}
const expected = { txHash:hash, tokenContract:token, receiveAddress:recipient, amountRaw:amount, tokenDecimals:18, minConfirmations:12 }

test('confirms an exact matching token transfer after required confirmations',()=>{
  assert.deepEqual(verifyBep20Transfer(receipt, 111n, expected), {ok:true,logIndex:0,blockNumber:100n,amountRaw:amount})
})
test('fails closed while under confirmation threshold',()=>{
  assert.equal(verifyBep20Transfer(receipt, 110n, expected).ok,false)
})
test('rejects transaction to another address',()=>{
  assert.equal(verifyBep20Transfer(receipt, 111n, {...expected,receiveAddress:'0x'+'d'.repeat(40)}).ok,false)
})
test('rejects wrong token contract',()=>{
  assert.equal(verifyBep20Transfer(receipt,111n,{...expected,tokenContract:'0x'+'d'.repeat(40)}).ok,false)
})
test('rejects wrong hash and failed transactions',()=>{
  assert.equal(verifyBep20Transfer(receipt,111n,{...expected,txHash:'0x'+'e'.repeat(64)}).ok,false)
  assert.equal(verifyBep20Transfer({...receipt,status:'0x0'},111n,expected).ok,false)
})
test('rejects underpayment',()=>{
  assert.equal(verifyBep20Transfer(receipt,111n,{...expected,amountRaw:amount+1n}).ok,false)
})
test('token unit parser never rounds floats',()=>{
  assert.equal(tokenUnits('49.00',18),49n * 10n**18n)
  assert.throws(()=>tokenUnits('0.0000001',6))
  assert.throws(()=>tokenUnits('-1',18))
})

test('rejects a different transfer amount to prevent wrong-order attribution',()=>{
  assert.equal(verifyBep20Transfer(receipt,111n,{...expected,amountRaw:amount-1n}).ok,false)
})

test('settles only the specified indexed transfer even if one tx has multiple identical logs',()=>{
  const duplicate = {...receipt,logs:[
    {...receipt.logs[0],logIndex:'0x3'},
    {...receipt.logs[0],logIndex:'0x7'},
  ]}
  const selected = verifyBep20Transfer(duplicate,111n,{...expected,expectedLogIndex:7})
  assert.deepEqual(selected,{ok:true,logIndex:7,blockNumber:100n,amountRaw:amount})
  assert.equal(verifyBep20Transfer(duplicate,111n,{...expected,expectedLogIndex:8}).ok,false)
  assert.equal(verifyBep20Transfer(duplicate,111n,{...expected,expectedLogIndex:-1}).ok,false)
})
