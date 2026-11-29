/**
 * The values the snapshots of `messageWriteRecipe.test.ts` held, keyed as Jest keyed
 * them (spec §6.7; helpers/expectedSnapshot.ts). Written once from the
 * received values; Jest checks, in that test, that each one serialises to the
 * stored snapshot byte for byte. Nothing rewrites this file.
 */
export const EXPECTED: Readonly<Record<string, unknown>> = {
  'a message write sends what the old chain sent upsert an existing message, granted 1':
    [
      {
        session: 'stateless',
        method: 'GET',
        url: '/sap/bc/adt/messageclass/zmc?version=workingArea',
        data: undefined,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc/messages/001?_action=LOCK_MSG&accessMode=MODIFY',
        data: null,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc?_action=LOCK&accessMode=MODIFY&msgNo=001&onSave=X',
        data: null,
      },
      {
        session: 'stateless',
        method: 'PUT',
        url: '/sap/bc/adt/messageclass/zmc?lockHandle=CH',
        data: '<?xml version="1.0" encoding="UTF-8"?><mc:messageClass xmlns:mc="http://www.sap.com/adt/MessageClass" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="ZMC" adtcore:description="messages" adtcore:type="MSAG/N"><mc:messages mc:msgno="001" mc:msgtext="changed" mc:lockhandle="MH"/><mc:messages mc:msgno="002" mc:msgtext="second"/></mc:messageClass>',
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc?_action=UNLOCK&lockHandle=CH',
        data: null,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc/messages/001?_action=UNLOCK_ALL',
        data: '[001]',
      },
    ],
  'a message write sends what the old chain sent upsert a new message, granted 1':
    [
      {
        session: 'stateless',
        method: 'GET',
        url: '/sap/bc/adt/messageclass/zmc?version=workingArea',
        data: undefined,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc/messages/003?_action=LOCK_MSG&accessMode=MODIFY',
        data: null,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc?_action=LOCK&accessMode=MODIFY&msgNo=003&onSave=X',
        data: null,
      },
      {
        session: 'stateless',
        method: 'PUT',
        url: '/sap/bc/adt/messageclass/zmc?lockHandle=CH',
        data: '<?xml version="1.0" encoding="UTF-8"?><mc:messageClass xmlns:mc="http://www.sap.com/adt/MessageClass" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="ZMC" adtcore:description="messages" adtcore:type="MSAG/N"><mc:messages mc:msgno="001" mc:msgtext="first"/><mc:messages mc:msgno="002" mc:msgtext="second"/><mc:messages mc:msgno="003" mc:msgtext="third" mc:lockhandle="MH"/></mc:messageClass>',
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc?_action=UNLOCK&lockHandle=CH',
        data: null,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc/messages/003?_action=UNLOCK_ALL',
        data: '[003]',
      },
    ],
  'a message write sends what the old chain sent remove a message, granted 1': [
    {
      session: 'stateless',
      method: 'GET',
      url: '/sap/bc/adt/messageclass/zmc?version=workingArea',
      data: undefined,
    },
    {
      session: 'stateful',
      method: 'POST',
      url: '/sap/bc/adt/messageclass/zmc/messages/002?_action=LOCK_MSG&accessMode=MODIFY',
      data: null,
    },
    {
      session: 'stateful',
      method: 'POST',
      url: '/sap/bc/adt/messageclass/zmc?_action=LOCK&accessMode=MODIFY&msgNo=002&onSave=X',
      data: null,
    },
    {
      session: 'stateless',
      method: 'PUT',
      url: '/sap/bc/adt/messageclass/zmc?lockHandle=CH',
      data: '<?xml version="1.0" encoding="UTF-8"?><mc:messageClass xmlns:mc="http://www.sap.com/adt/MessageClass" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="ZMC" adtcore:description="messages" adtcore:type="MSAG/N"><mc:messages mc:msgno="001" mc:msgtext="first"/><mc:deletedmessages mc:msgno="002" mc:msgtext="second" mc:lockhandle="MH"/></mc:messageClass>',
    },
    {
      session: 'stateful',
      method: 'POST',
      url: '/sap/bc/adt/messageclass/zmc?_action=UNLOCK&lockHandle=CH',
      data: null,
    },
    {
      session: 'stateful',
      method: 'POST',
      url: '/sap/bc/adt/messageclass/zmc/messages/002?_action=UNLOCK_ALL',
      data: '[002]',
    },
  ],
  'a message write sends what the old chain sent upsert an existing message, message lock refused 1':
    [
      {
        session: 'stateless',
        method: 'GET',
        url: '/sap/bc/adt/messageclass/zmc?version=workingArea',
        data: undefined,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc/messages/001?_action=LOCK_MSG&accessMode=MODIFY',
        data: null,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc?_action=LOCK&accessMode=MODIFY&msgNo=001&onSave=X',
        data: null,
      },
      {
        session: 'stateless',
        method: 'PUT',
        url: '/sap/bc/adt/messageclass/zmc?lockHandle=CH',
        data: '<?xml version="1.0" encoding="UTF-8"?><mc:messageClass xmlns:mc="http://www.sap.com/adt/MessageClass" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="ZMC" adtcore:description="messages" adtcore:type="MSAG/N"><mc:messages mc:msgno="001" mc:msgtext="changed" mc:lockhandle="CH"/><mc:messages mc:msgno="002" mc:msgtext="second"/></mc:messageClass>',
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc?_action=UNLOCK&lockHandle=CH',
        data: null,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc/messages/001?_action=UNLOCK_ALL',
        data: '[001]',
      },
    ],
  'a message write sends what the old chain sent upsert a new message, message lock refused 1':
    [
      {
        session: 'stateless',
        method: 'GET',
        url: '/sap/bc/adt/messageclass/zmc?version=workingArea',
        data: undefined,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc/messages/003?_action=LOCK_MSG&accessMode=MODIFY',
        data: null,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc?_action=LOCK&accessMode=MODIFY&msgNo=003&onSave=X',
        data: null,
      },
      {
        session: 'stateless',
        method: 'PUT',
        url: '/sap/bc/adt/messageclass/zmc?lockHandle=CH',
        data: '<?xml version="1.0" encoding="UTF-8"?><mc:messageClass xmlns:mc="http://www.sap.com/adt/MessageClass" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="ZMC" adtcore:description="messages" adtcore:type="MSAG/N"><mc:messages mc:msgno="001" mc:msgtext="first"/><mc:messages mc:msgno="002" mc:msgtext="second"/><mc:messages mc:msgno="003" mc:msgtext="third" mc:lockhandle="CH"/></mc:messageClass>',
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc?_action=UNLOCK&lockHandle=CH',
        data: null,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc/messages/003?_action=UNLOCK_ALL',
        data: '[003]',
      },
    ],
  'a message write sends what the old chain sent remove a message, message lock refused 1':
    [
      {
        session: 'stateless',
        method: 'GET',
        url: '/sap/bc/adt/messageclass/zmc?version=workingArea',
        data: undefined,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc/messages/002?_action=LOCK_MSG&accessMode=MODIFY',
        data: null,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc?_action=LOCK&accessMode=MODIFY&msgNo=002&onSave=X',
        data: null,
      },
      {
        session: 'stateless',
        method: 'PUT',
        url: '/sap/bc/adt/messageclass/zmc?lockHandle=CH',
        data: '<?xml version="1.0" encoding="UTF-8"?><mc:messageClass xmlns:mc="http://www.sap.com/adt/MessageClass" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="ZMC" adtcore:description="messages" adtcore:type="MSAG/N"><mc:messages mc:msgno="001" mc:msgtext="first"/><mc:deletedmessages mc:msgno="002" mc:msgtext="second" mc:lockhandle="CH"/></mc:messageClass>',
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc?_action=UNLOCK&lockHandle=CH',
        data: null,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc/messages/002?_action=UNLOCK_ALL',
        data: '[002]',
      },
    ],
  'a message write sends what the old chain sent upsert an existing message, class-for-message lock refused 1':
    [
      {
        session: 'stateless',
        method: 'GET',
        url: '/sap/bc/adt/messageclass/zmc?version=workingArea',
        data: undefined,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc/messages/001?_action=LOCK_MSG&accessMode=MODIFY',
        data: null,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc?_action=LOCK&accessMode=MODIFY&msgNo=001&onSave=X',
        data: null,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc?_action=LOCK&accessMode=MODIFY',
        data: null,
      },
      {
        session: 'stateless',
        method: 'PUT',
        url: '/sap/bc/adt/messageclass/zmc?lockHandle=PH',
        data: '<?xml version="1.0" encoding="UTF-8"?><mc:messageClass xmlns:mc="http://www.sap.com/adt/MessageClass" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="ZMC" adtcore:description="messages" adtcore:type="MSAG/N"><mc:messages mc:msgno="001" mc:msgtext="changed" mc:lockhandle="MH"/><mc:messages mc:msgno="002" mc:msgtext="second"/></mc:messageClass>',
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc?_action=UNLOCK&lockHandle=PH',
        data: null,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc/messages/001?_action=UNLOCK_ALL',
        data: '[001]',
      },
    ],
  'a message write sends what the old chain sent upsert a new message, class-for-message lock refused 1':
    [
      {
        session: 'stateless',
        method: 'GET',
        url: '/sap/bc/adt/messageclass/zmc?version=workingArea',
        data: undefined,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc/messages/003?_action=LOCK_MSG&accessMode=MODIFY',
        data: null,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc?_action=LOCK&accessMode=MODIFY&msgNo=003&onSave=X',
        data: null,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc?_action=LOCK&accessMode=MODIFY',
        data: null,
      },
      {
        session: 'stateless',
        method: 'PUT',
        url: '/sap/bc/adt/messageclass/zmc?lockHandle=PH',
        data: '<?xml version="1.0" encoding="UTF-8"?><mc:messageClass xmlns:mc="http://www.sap.com/adt/MessageClass" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="ZMC" adtcore:description="messages" adtcore:type="MSAG/N"><mc:messages mc:msgno="001" mc:msgtext="first"/><mc:messages mc:msgno="002" mc:msgtext="second"/><mc:messages mc:msgno="003" mc:msgtext="third" mc:lockhandle="MH"/></mc:messageClass>',
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc?_action=UNLOCK&lockHandle=PH',
        data: null,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc/messages/003?_action=UNLOCK_ALL',
        data: '[003]',
      },
    ],
  'a message write sends what the old chain sent remove a message, class-for-message lock refused 1':
    [
      {
        session: 'stateless',
        method: 'GET',
        url: '/sap/bc/adt/messageclass/zmc?version=workingArea',
        data: undefined,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc/messages/002?_action=LOCK_MSG&accessMode=MODIFY',
        data: null,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc?_action=LOCK&accessMode=MODIFY&msgNo=002&onSave=X',
        data: null,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc?_action=LOCK&accessMode=MODIFY',
        data: null,
      },
      {
        session: 'stateless',
        method: 'PUT',
        url: '/sap/bc/adt/messageclass/zmc?lockHandle=PH',
        data: '<?xml version="1.0" encoding="UTF-8"?><mc:messageClass xmlns:mc="http://www.sap.com/adt/MessageClass" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="ZMC" adtcore:description="messages" adtcore:type="MSAG/N"><mc:messages mc:msgno="001" mc:msgtext="first"/><mc:deletedmessages mc:msgno="002" mc:msgtext="second" mc:lockhandle="MH"/></mc:messageClass>',
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc?_action=UNLOCK&lockHandle=PH',
        data: null,
      },
      {
        session: 'stateful',
        method: 'POST',
        url: '/sap/bc/adt/messageclass/zmc/messages/002?_action=UNLOCK_ALL',
        data: '[002]',
      },
    ],
};
