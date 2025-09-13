const { ethers } = require("hardhat");

async function main() {
    console.log("开始部署Staking合约...");
    
    // 获取部署者账户
    const [deployer] = await ethers.getSigners();
    console.log("部署账户:", deployer.address);
    console.log("账户余额:", ethers.utils.formatEther(await deployer.getBalance()));
    
    // 部署质押代币 (STAKE)
    console.log("\n部署质押代币...");
    const StakeToken = await ethers.getContractFactory("TestToken");
    const stakeToken = await StakeToken.deploy(
        "Stake Token",
        "STAKE",
        18,
        1000000 // 1,000,000 STAKE
    );
    await stakeToken.deployed();
    console.log("质押代币地址:", stakeToken.address);
    
    // 部署奖励代币 (REWARD)
    console.log("\n部署奖励代币...");
    const RewardToken = await ethers.getContractFactory("TestToken");
    const rewardToken = await RewardToken.deploy(
        "Reward Token",
        "REWARD",
        18,
        10000000 // 10,000,000 REWARD
    );
    await rewardToken.deployed();
    console.log("奖励代币地址:", rewardToken.address);
    
    // 部署质押合约
    console.log("\n部署质押合约...");
    const StakingContract = await ethers.getContractFactory("StakingContract");
    const stakingContract = await StakingContract.deploy(
        stakeToken.address,
        rewardToken.address
    );
    await stakingContract.deployed();
    console.log("质押合约地址:", stakingContract.address);
    
    // 向质押合约转入奖励代币
    console.log("\n向质押合约转入奖励代币...");
    const rewardAmount = ethers.utils.parseEther("1000000"); // 1,000,000 REWARD
    await rewardToken.transfer(stakingContract.address, rewardAmount);
    console.log("已转入奖励代币:", ethers.utils.formatEther(rewardAmount));
    
    // 设置奖励率 (每秒1个REWARD代币)
    console.log("\n设置奖励率...");
    const rewardRate = ethers.utils.parseEther("1"); // 1 REWARD per second
    await stakingContract.setRewardRate(rewardRate);
    console.log("奖励率设置为:", ethers.utils.formatEther(rewardRate), "REWARD/秒");
    
    console.log("\n=== 部署完成 ===");
    console.log("质押代币 (STAKE):", stakeToken.address);
    console.log("奖励代币 (REWARD):", rewardToken.address);
    console.log("质押合约:", stakingContract.address);
    
    // 保存合约地址到文件
    const fs = require('fs');
    const addresses = {
        stakeToken: stakeToken.address,
        rewardToken: rewardToken.address,
        stakingContract: stakingContract.address,
        deployer: deployer.address
    };
    
    fs.writeFileSync(
        'deployed-addresses.json',
        JSON.stringify(addresses, null, 2)
    );
    console.log("\n合约地址已保存到 deployed-addresses.json");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });