import { Request, Response } from 'express';

import httpStatus from 'http-status';
import {
  create,
  read,
  update,
  isSignatureValid,
  queueApproval,
  authClient,
} from '@components/user/user.service';
import { Client, auth } from 'twitter-api-sdk';
import { IUser } from '@components/user/user.interface';
import config from '@config/config';
import Web3 from 'web3';
import axios from 'axios';
const web3 = new Web3('https://rpc.api.moonbase.moonbeam.network');
const STATE = 'lunacred';
const CODE_CHALLENGE = 'a543d136-2cc0-4651-b571-e972bf116556';
const clientIdAndSecret =
  'U0VKdlIya3lSVmQxZEc1aVNqZzRTVk5mYldFNk1UcGphUTpGRVBScFBpdTQ1NlZFR0lmRm9VbXhsVEc4OTNMT19aT3NnWkZjeW5lOXQtejBKUUhwYg==';
const redirectUri = 'http://localhost:8080/api/callback';
const readUser = async (req: Request, res: Response) => {
  res.status(httpStatus.OK);
  res.send({
    message: 'Read',
    output: await read(req.params.address.toLowerCase()),
  });
};

const checkusers = async (req: Request, res: Response) => {
  const { stakeForAddress, address } = req.body;
  console.log(stakeForAddress, address, 'this is address');

  if (stakeForAddress === address) {
    res.send({ message: 'User cannot stake for themselves' }).status(401);
    return;
  }
  const user = await read(address.toLowerCase());
  console.log(user, 'user ');

  const stakeUser = await read(stakeForAddress.toLowerCase());
  if (user) {
    // if (stakeUser) {
    //   return res.send({ message: 'User already exists' }).status(200);
    // }
    return res
      .send({ message: 'stake user must link the account to twitter' })
      .status(200);
  } else {
    return res.status(404).json('not found');
  }
};
const getUserOauthUrl = async (req: Request, res: Response) => {
  const authUrl = authClient.generateAuthURL({
    state: STATE,
    code_challenge_method: 'plain',
    code_challenge: CODE_CHALLENGE,
  });
  res.send({ url: authUrl });
};

const twitterCallback = async (req: Request, res: Response) => {
  const { code, state } = req.query;
  console.log('code', code, 'hits the callback');

  if (state !== STATE) return res.status(500).send("State isn't matching");
  res.redirect(`http://localhost:3000/link-twitter?twitterAuthCode=${code}`);
};

const queueTest = async (req: Request, res: Response) => {
  const user = {
    address: (Math.random() + 1).toString(36).substring(7),
    signature: (Math.random() + 1).toString(36).substring(7),
    twitterId: (Math.random() + 1).toString(36).substring(7),
  } as IUser;
  await create(user);
  queueApproval(user);
  res.send({ message: 'queued' });
};

const linkUserTwitter = async (req: Request, res: Response) => {
  try {
    let { code, address, signature } = req.body;
    console.log(req.body);

    address = address.toLowerCase();
    const dbUser = await read(address);
    if (dbUser && dbUser.approved) {
      res
        .status(httpStatus.BAD_REQUEST)
        .send({ message: 'Wallet already approved' });
      return;
    }
    const url = 'https://api.twitter.com/2/oauth2/token';

    if (!isSignatureValid(address as string, signature as string)) {
      return res.send({ error: 'Signature invalid!' });
    }

    const formData = new URLSearchParams();
    formData.append('grant_type', 'authorization_code');
    formData.append('code', code);
    formData.append('redirect_uri', redirectUri);
    formData.append('code_verifier', CODE_CHALLENGE);

    // Debug the request
    console.log('Request URL:', url);
    console.log('Form Data:', Object.fromEntries(formData));

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization:
          'Basic U0VKdlIya3lSVmQxZEc1aVNqZzRTVk5mYldFNk1UcGphUTpGRVBScFBpdTQ1NlZFR0lmRm9VbXhsVEc4OTNMT19aT3NnWkZjeW5lOXQtejBKUUhwYg==',
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: formData.toString(),
    });

    let { access_token } = await response.json();
    if (!access_token) {
      return res.send({ error: 'Invalid code' });
    }
    // const requestToken = data.access_token;
    const { data } = await axios.get('https://api.x.com/2/users/me', {
      headers: {
        Authorization: `Bearer ${access_token}`,
      },
    });
    console.log(data);

    const userData: IUser = {
      twitterId: data.data.id,
      address,
      signature,
      twitterUserName: data.data.username,
    };
    if (data.data.id) {
      console.log('userData - ', userData);
      create(userData);
      return res
        .status(httpStatus.OK)
        .send({ msg: 'Twitter account linked successfully' });
    }

    return res.status(404).send({ message: 'User not found try agin ' });
  } catch (error) {
    console.log(error);
    res.send({ error });
  }
};

export {
  readUser,
  getUserOauthUrl,
  twitterCallback,
  linkUserTwitter,
  queueTest,
  checkusers,
};
