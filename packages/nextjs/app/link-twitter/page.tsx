// pages/link-twitter.js
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { redirect } from "next/navigation";
import { IDKitWidget, ISuccessResult, VerificationLevel } from "@worldcoin/idkit";
import axios from "axios";
import toast from "react-hot-toast";
import { useAccount, useConnect, useDisconnect } from "wagmi";
import { RainbowKitCustomConnectButton } from "~~/components/scaffold-eth";
import { useScaffoldWriteContract } from "~~/hooks/scaffold-eth";

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

// pages/link-twitter.js

const LinkTwitter = () => {
  const { address, isConnected } = useAccount(); // Wallet address
  const { connect, connectors } = useConnect(); // Wallet connect
  const { disconnect } = useDisconnect(); // Wallet disconnect
  const [twitterData, setTwitterData] = useState(null); // Twitter data
  const [isTwitterConnected, setIsTwitterConnected] = useState(false); // Twitter connection status
  const [code, setCode] = useState("");
  const router = useRouter();
  // Twitter Auth URL - replace this with your Twitter callback URL
  const twitterAuthUrl = "/api/get-twitter-auth-url";

  // Fetch Twitter data from backend (linked status)
  // const fetchTwitterData = async () => {
  //   try {
  //     const { data } = await axios.get("/api/get-twitter-data");
  //     setTwitterData(data);
  //     setIsTwitterConnected(true);
  //   } catch (error) {
  //     console.error("Error fetching Twitter data", error);
  //     setIsTwitterConnected(false);
  //   }
  // };

  // // On mount, check if Twitter is connected
  // useEffect(() => {
  //   fetchTwitterData();
  // }, []);

  // Handle Twitter connect
  const handleTwitterConnect = async () => {
    try {
      const { data } = await axios.get(twitterAuthUrl);
      window.location.href = data.url; // Redirect to Twitter auth
    } catch (error) {
      console.error("Error connecting Twitter", error);
    }
  };

  // Handle link both (Twitter & Wallet)
  const handleLinkBoth = async () => {
    //   if (!address || !twitterData?.id) return;
    //   try {
    //     const { data } = await axios.post('/api/link-twitter-wallet', {
    //       address,
    //       twitterId: twitterData.id,
    //     });
    //     alert('Linked Successfully!');
    //   } catch (error) {
    //     console.error('Error linking Twitter and Wallet', error);
    //   }
  };
  const { writeContractAsync } = useScaffoldWriteContract("LunaCred");
  console.log("Connected to wallet");
  const searchParams = useSearchParams();
  const TCODE = searchParams.get("twitterAuthCode");
  console.log("TCODE", TCODE, address);

  const linkTwitterAccount = async () => {
    console.log("TCODE", TCODE);

    setCode(TCODE || "");
    try {
      const response = await axios.post("http://localhost:8080/api/link-twitter", {
        code: TCODE,
        address,
        signature: "asdfasdfasdd",
      });

      if (response.status === 200) {
        const response = await writeContractAsync({
          functionName: "grant_member",
          args: [address],
        });

        // Update userStakesData after successful staking

        toast.success("Staking successful!");
        alert("Twitter account linked successfully");
        router.push("/dashboard");
      } else {
        alert(response.data.message || "Unexpected response");
      }
    } catch (err) {
      console.error("Error linking Twitter account:", err);
      alert("Failed to link Twitter account");
    }
  };
  useEffect(() => {
    if (TCODE) {
      console.log("Linking Twitter account...");

      linkTwitterAccount();
    }
  }, [TCODE, isConnected]);
  const onSuccess = () => {
    // This is where you should perform any actions after the modal is closed
    // Such as redirecting the user to a new page
    console.log("success connected to worldcoin id");

    window.location.href = "/dashboard";
  };
  const handleVerify = async (proof: ISuccessResult) => {
    console.log("handling proof", proof);

    const res = await fetch("http://localhost:3001/verify/world-id", {
      // route to your backend will depend on implementation
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(proof),
    });
    if (res.ok) {
      router.push("/dashboard");
    }
    if (!res.ok) {
      throw new Error("Verification failed.");
    }
  };

  return (
    <div className="dashboard-bg h-screen flex justify-center items-center">
      <div className="p-6 bg-white/10 backdrop-blur-md rounded-lg shadow-lg max-w-lg w-full mx-auto mt-12">
        <h1 className="text-2xl font-semibold text-center text-white mb-6">Connect to Twitter with your wallet</h1>

        {/* Step 1: Connect with Twitter/X */}
        <div className="mb-6">
          <h2 className="text-xl text-white mb-2">1. Connect with Twitter/X</h2>
          {isTwitterConnected ? (
            <p className="text-white">{/* Connected as: @{twitterData?.username || 'Fetching...'} */}</p>
          ) : (
            <button
              onClick={handleTwitterConnect}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow-md transition-colors duration-300"
            >
              <a href="https://twitter.com/i/oauth2/authorize?state=lunacred&code_challenge_method=plain&code_challenge=a543d136-2cc0-4651-b571-e972bf116556&client_id=%22SEJvR2kyRVd1dG5iSjg4SVNfbWE6MTpjaQ%22&scope=tweet.read%20users.read%20follows.read%20follows.write&response_type=code&redirect_uri=http%3A%2F%2Flocalhost%3A8080%2Fapi%2Fcallback">
                {" "}
                Connect Twitter
              </a>
            </button>
          )}
        </div>

        {/* Step 2: Connect Wallet */}
        <div className="mb-6">
          <h2 className="text-xl text-white mb-2">2. Connect Your Wallet</h2>
          {isConnected ? <p className="text-white">Connected Wallet: {address}</p> : <RainbowKitCustomConnectButton />}
        </div>
        <div className="flex justify-center items-center text-xl font-bold">
          <p className="">OR</p>
        </div>
        <IDKitWidget
          app_id="app_06dfaf6fb5f0b8ac58c10bf412238ffb" // obtained from the Developer Portal
          action="wallet-connect" // obtained from the Developer Portal
          onSuccess={onSuccess} // callback when the modal is closed
          handleVerify={handleVerify} // callback when the proof is received
          verification_level={VerificationLevel.Device}
        >
          {({ open }: { open: () => void }) => (
            // This is the button that will open the IDKit modal
            <button
              onClick={open}
              className="w-max  bg-white border-[3px] border-black rounded-xl flex justify-between items-center gap-4 px-1 mb-10 ml-auto mr-auto"
            >
              <Image src="/worldid.png" alt="" className="" height={35} width={35} />{" "}
              <p className="text font-semibold text-black">World ID</p>
            </button>
          )}
        </IDKitWidget>
        {/* Step 3: Link Both */}
        <div className="mb-6">
          <h2 className="text-xl text-white mb-2">3. Link Both</h2>
          {isConnected && isTwitterConnected ? (
            <button
              onClick={handleLinkBoth}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-lg shadow-md transition-colors duration-300"
            >
              Link Wallet & Twitter
            </button>
          ) : (
            <p className="text-white">Please connect both Twitter and your wallet to proceed.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default LinkTwitter;
