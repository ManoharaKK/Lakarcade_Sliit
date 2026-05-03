import { CryptoHookFactory } from "@_types/hook";
import useSWR from "swr";
import { Nft } from "@_types/nft";
import { formatEther, parseEther } from "ethers";
import { useCallback } from "react";

type UseListedNftsResponse = {
  buyNft: (token: number, value: number) => Promise<void>;
}

type ListedNftsHookFactory = CryptoHookFactory<Nft[], UseListedNftsResponse>
export type UseListedNftsHook = ReturnType<ListedNftsHookFactory>

export const hookFactory: ListedNftsHookFactory = ({contract}) => () => {
  const {data, ...swr} = useSWR(
    contract ? "web3/useListedNfts" : null,
    async () => {
      if (!contract) return [];
      const nfts = [] as Nft[];
      const coreNfts = await contract.getAllNftsOnSale();
      
      for  (let i = 0; i < coreNfts.length; i++) {
        const item = coreNfts[i];
        
        try {
          // Get tokenId - handle both bigint and BigNumber
          const tokenIdValue = typeof item.tokenId === 'bigint' 
            ? Number(item.tokenId)
            : typeof (item.tokenId as any)?.toNumber === 'function'
              ? (item.tokenId as any).toNumber()
              : Number(item.tokenId);
          
          const tokenURI = await contract!.tokenURI(tokenIdValue);
          console.log(`Token ${tokenIdValue} URI:`, tokenURI);
          
          let meta = null;
          try {
            const metaRes = await fetch(tokenURI);
            if (metaRes.ok) {
              meta = await metaRes.json();
              console.log(`Token ${tokenIdValue} metadata:`, meta);
            }
          } catch (metaError) {
            console.error(`Error fetching metadata for token ${tokenIdValue}:`, metaError);
          }

          // Keep exact wei (string) for buyNft so msg.value matches contract price
          const priceValue = (item.price as any)?.toString?.() ?? String(item.price);
          const priceInEth = parseFloat(formatEther(priceValue));
          
          const nftData = {
            price: priceInEth,
            priceWei: priceValue,
            tokenId: tokenIdValue,
            creator: item.creator,
            isListed: item.isListed,
            meta: meta || {
              name: `NFT #${tokenIdValue}`,
              description: `A unique creature NFT`,
              image: '/images/placeholder.png',
              attributes: []
            }
          };
          
          console.log(`Processed NFT ${tokenIdValue}:`, nftData);
          nfts.push(nftData);
        } catch (error) {
          console.error(`Error processing NFT at index ${i}:`, error);
        }
      }
      
      console.log("Total NFTs processed:", nfts.length);

      
      return nfts;
    }
  )

  const buyNft = useCallback (async (tokenId: number, value: number) => {
    try{
      const c = contract as any;
      if (!c) {
        alert("Wallet/contract not connected.");
        return;
      }

      // Pre-checks to avoid opaque estimateGas errors and show user-friendly popups
      const [item, owner, signer] = await Promise.all([
        c.getNftItem(tokenId),
        c.ownerOf(tokenId),
        c.runner?.getAddress ? c.runner.getAddress() : Promise.resolve(undefined),
      ]);

      const buyer = signer ? String(signer).toLowerCase() : "";
      const seller = String(owner).toLowerCase();

      if (!item?.isListed) {
        alert("This NFT is not listed for sale anymore.");
        return;
      }

      if (buyer && buyer === seller) {
        alert("You already own this NFT. Listing owner cannot buy the same NFT.");
        return;
      }

      // Always use exact on-chain wei price to avoid precision mismatch
      const exactWei = item?.price;
      if (exactWei == null) {
        alert("Unable to read NFT price from contract.");
        return;
      }

      const result = await c.buyNft(
        tokenId,
        { value: exactWei }
      );
      await result.wait();

      alert("You have bought the NFT.see profile page");

    }catch(e: any){
      const isUserRejected =
        e?.code === 4001 ||
        e?.code === "ACTION_REJECTED" ||
        /user denied|user rejected|rejected/i.test(String(e?.reason || e?.shortMessage || e?.message || ""));

      // Do not spam stack traces when user intentionally rejects the wallet prompt
      if (!isUserRejected) {
        console.error("Error buying NFT:", e);
      }

      if (isUserRejected) {
        alert("Transaction canceled. You rejected the wallet confirmation.");
        return;
      }

      const raw = e?.reason || e?.shortMessage || e?.message || "";
      const msg = String(raw);
      if (/already own this nft|already own/i.test(msg)) {
        alert("You already own this NFT. The listing owner cannot buy the same NFT again.");
      } else if (/not listed for sale|not listed/i.test(msg)) {
        alert("This NFT is not listed for sale.");
      } else if (/asking price|submit the asking price|insufficient funds/i.test(msg)) {
        alert("Price mismatch or insufficient balance. Please check your wallet balance and try again.");
      } else if (/missing revert data|estimateGas|call exception/i.test(msg)) {
        alert("Transaction failed before sending. This usually means the NFT is already sold, unlisted, or you are the owner.");
      } else {
        alert(`NFT purchase failed: ${msg || "Unknown error"}`);
      }
    }
  }, [contract])
  return {
    ...swr,
    buyNft,
    data: data || [],
  };
}